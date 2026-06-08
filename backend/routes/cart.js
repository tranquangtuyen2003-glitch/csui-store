const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// =============================================
// CART ROUTES - Giỏ hàng (Server-side)
// =============================================

/**
 * GET /api/cart
 * Lấy giỏ hàng của user hiện tại
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query(`
                SELECT 
                    c.id, c.product_id, c.size, c.quantity,
                    p.name, p.price, p.old_price, p.image, p.is_available
                FROM Cart c
                JOIN Products p ON c.product_id = p.id
                WHERE c.user_id = @user_id
                ORDER BY c.added_at DESC
            `);

        // Tính tổng
        const items = result.recordset;
        const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        res.json({
            success: true,
            data: {
                items,
                totalAmount,
                itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
            }
        });

    } catch (err) {
        console.error('Get cart error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * POST /api/cart
 * Thêm sản phẩm vào giỏ hàng
 */
router.post('/', verifyToken, async (req, res) => {
    try {
        const { product_id, size, quantity = 1 } = req.body;

        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin sản phẩm.' });
        }

        const pool = await getPool();

        // Kiểm tra sản phẩm tồn tại
        const productCheck = await pool.request()
            .input('id', sql.Int, product_id)
            .query('SELECT id, is_available FROM Products WHERE id = @id');

        if (productCheck.recordset.length === 0 || !productCheck.recordset[0].is_available) {
            return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại.' });
        }

        // Kiểm tra đã có trong giỏ chưa
        const existCheck = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('product_id', sql.Int, product_id)
            .input('size', sql.NVarChar, size || 'Freesize')
            .query(`
                SELECT id, quantity FROM Cart
                WHERE user_id = @user_id AND product_id = @product_id AND size = @size
            `);

        if (existCheck.recordset.length > 0) {
            // Tăng số lượng nếu đã có
            await pool.request()
                .input('id', sql.Int, existCheck.recordset[0].id)
                .input('quantity', sql.Int, quantity)
                .query('UPDATE Cart SET quantity = quantity + @quantity WHERE id = @id');
        } else {
            // Thêm mới
            await pool.request()
                .input('user_id', sql.Int, req.user.id)
                .input('product_id', sql.Int, product_id)
                .input('size', sql.NVarChar, size || 'Freesize')
                .input('quantity', sql.Int, quantity)
                .query(`
                    INSERT INTO Cart (user_id, product_id, size, quantity, added_at)
                    VALUES (@user_id, @product_id, @size, @quantity, GETDATE())
                `);
        }

        res.json({ success: true, message: 'Đã thêm vào giỏ hàng.' });

    } catch (err) {
        console.error('Add to cart error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/cart/:id
 * Cập nhật số lượng sản phẩm trong giỏ
 */
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ success: false, message: 'Số lượng không hợp lệ.' });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('user_id', sql.Int, req.user.id)
            .input('quantity', sql.Int, quantity)
            .query('UPDATE Cart SET quantity = @quantity WHERE id = @id AND user_id = @user_id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm trong giỏ.' });
        }

        res.json({ success: true, message: 'Đã cập nhật số lượng.' });

    } catch (err) {
        console.error('Update cart error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * DELETE /api/cart/:id
 * Xóa 1 sản phẩm khỏi giỏ
 */
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('user_id', sql.Int, req.user.id)
            .query('DELETE FROM Cart WHERE id = @id AND user_id = @user_id');

        res.json({ success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng.' });

    } catch (err) {
        console.error('Delete cart item error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * DELETE /api/cart
 * Xóa toàn bộ giỏ hàng
 */
router.delete('/', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query('DELETE FROM Cart WHERE user_id = @user_id');

        res.json({ success: true, message: 'Đã xóa toàn bộ giỏ hàng.' });

    } catch (err) {
        console.error('Clear cart error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

module.exports = router;
