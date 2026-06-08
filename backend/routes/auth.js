const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// =============================================
// AUTH ROUTES - Đăng ký / Đăng nhập
// =============================================

/**
 * POST /api/auth/register
 * Đăng ký tài khoản mới
 */
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ họ tên, email và mật khẩu.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
        }

        const pool = await getPool();

        // Kiểm tra email đã tồn tại chưa
        const checkResult = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT id FROM Users WHERE email = @email');

        if (checkResult.recordset.length > 0) {
            return res.status(409).json({ success: false, message: 'Email này đã được đăng ký. Vui lòng dùng email khác.' });
        }

        // Mã hóa mật khẩu
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Thêm user mới vào database
        const insertResult = await pool.request()
            .input('name', sql.NVarChar, name)
            .input('email', sql.NVarChar, email)
            .input('password_hash', sql.NVarChar, passwordHash)
            .input('phone', sql.NVarChar, phone || null)
            .query(`
                INSERT INTO Users (name, email, password_hash, phone, role, created_at)
                OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.role
                VALUES (@name, @email, @password_hash, @phone, 'customer', GETDATE())
            `);

        const newUser = insertResult.recordset[0];

        // Tạo JWT token
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công! Chào mừng bạn đến với C Sủi.',
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server. Vui lòng thử lại sau.' });
    }
});

/**
 * POST /api/auth/login
 * Đăng nhập
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu.' });
        }

        const pool = await getPool();

        // Tìm user theo email
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT * FROM Users WHERE email = @email');

        if (result.recordset.length === 0) {
            return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng.' });
        }

        const user = result.recordset[0];

        // Kiểm tra mật khẩu
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng.' });
        }

        // Kiểm tra tài khoản có bị khóa không
        if (!user.is_active) {
            return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa. Liên hệ admin.' });
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        // Cập nhật last_login
        await pool.request()
            .input('id', sql.Int, user.id)
            .query('UPDATE Users SET last_login = GETDATE() WHERE id = @id');

        res.json({
            success: true,
            message: `Chào mừng trở lại, ${user.name}!`,
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server. Vui lòng thử lại sau.' });
    }
});

/**
 * GET /api/auth/me
 * Lấy thông tin user đang đăng nhập
 */
router.get('/me', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query('SELECT id, name, email, phone, role, created_at FROM Users WHERE id = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
        }

        res.json({ success: true, user: result.recordset[0] });
    } catch (err) {
        console.error('Get me error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/auth/profile
 * Cập nhật thông tin cá nhân
 */
router.put('/profile', verifyToken, async (req, res) => {
    try {
        const { name, phone } = req.body;
        const pool = await getPool();

        await pool.request()
            .input('id', sql.Int, req.user.id)
            .input('name', sql.NVarChar, name)
            .input('phone', sql.NVarChar, phone || null)
            .query('UPDATE Users SET name = @name, phone = @phone WHERE id = @id');

        res.json({ success: true, message: 'Cập nhật thông tin thành công.' });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/auth/change-password
 * Đổi mật khẩu
 */
router.put('/change-password', verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ mật khẩu.' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query('SELECT password_hash FROM Users WHERE id = @id');

        const isMatch = await bcrypt.compare(currentPassword, result.recordset[0].password_hash);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng.' });
        }

        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(newPassword, salt);

        await pool.request()
            .input('id', sql.Int, req.user.id)
            .input('password_hash', sql.NVarChar, newHash)
            .query('UPDATE Users SET password_hash = @password_hash WHERE id = @id');

        res.json({ success: true, message: 'Đổi mật khẩu thành công.' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

module.exports = router;
