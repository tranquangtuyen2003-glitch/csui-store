const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// =============================================
// WISHLIST ROUTES - Danh sách yêu thích
// =============================================

/**
 * GET /api/wishlist
 * Lấy danh sách yêu thích của user
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query(`
                SELECT 
                    w.id as wishlist_id, w.added_at,
                    p.id as product_id, p.name, p.price, p.old_price,
                    p.image, p.hover_image, p.is_available
                FROM Wishlist w
                JOIN Products p ON w.product_id = p.id
                WHERE w.user_id = @user_id
                ORDER BY w.added_at DESC
            `);

        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error('Get wishlist error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * POST /api/wishlist
 * Thêm sản phẩm vào danh sách yêu thích
 */
router.post('/', verifyToken, async (req, res) => {
    try {
        const { product_id } = req.body;

        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Thiếu product_id.' });
        }

        const pool = await getPool();

        // Kiểm tra đã có trong wishlist chưa
        const existCheck = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('product_id', sql.Int, product_id)
            .query('SELECT id FROM Wishlist WHERE user_id = @user_id AND product_id = @product_id');

        if (existCheck.recordset.length > 0) {
            return res.status(409).json({ success: false, message: 'Sản phẩm đã có trong danh sách yêu thích.' });
        }

        await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('product_id', sql.Int, product_id)
            .query(`
                INSERT INTO Wishlist (user_id, product_id, added_at)
                VALUES (@user_id, @product_id, GETDATE())
            `);

        res.status(201).json({ success: true, message: 'Đã thêm vào danh sách yêu thích.' });

    } catch (err) {
        console.error('Add wishlist error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * DELETE /api/wishlist/:productId
 * Xóa sản phẩm khỏi danh sách yêu thích
 */
router.delete('/:productId', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('product_id', sql.Int, req.params.productId)
            .query('DELETE FROM Wishlist WHERE user_id = @user_id AND product_id = @product_id');

        res.json({ success: true, message: 'Đã xóa khỏi danh sách yêu thích.' });

    } catch (err) {
        console.error('Delete wishlist error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * POST /api/wishlist/toggle
 * Toggle yêu thích: nếu có thì xóa, chưa có thì thêm
 */
router.post('/toggle', verifyToken, async (req, res) => {
    try {
        const { product_id } = req.body;
        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Thiếu product_id.' });
        }

        const pool = await getPool();
        const existCheck = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('product_id', sql.Int, product_id)
            .query('SELECT id FROM Wishlist WHERE user_id = @user_id AND product_id = @product_id');

        if (existCheck.recordset.length > 0) {
            await pool.request()
                .input('user_id', sql.Int, req.user.id)
                .input('product_id', sql.Int, product_id)
                .query('DELETE FROM Wishlist WHERE user_id = @user_id AND product_id = @product_id');

            return res.json({ success: true, liked: false, message: 'Đã xóa khỏi danh sách yêu thích.' });
        } else {
            await pool.request()
                .input('user_id', sql.Int, req.user.id)
                .input('product_id', sql.Int, product_id)
                .query('INSERT INTO Wishlist (user_id, product_id, added_at) VALUES (@user_id, @product_id, GETDATE())');

            return res.json({ success: true, liked: true, message: 'Đã thêm vào danh sách yêu thích.' });
        }

    } catch (err) {
        console.error('Toggle wishlist error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

module.exports = router;
