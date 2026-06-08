const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// =============================================
// ADMIN ROUTES - Quản trị
// =============================================

/**
 * GET /api/admin/stats
 * Thống kê tổng quan cho dashboard Admin
 */
router.get('/stats', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();

        // Tổng doanh thu
        const revenueResult = await pool.request().query(`
            SELECT 
                ISNULL(SUM(total_amount), 0) as total_revenue,
                ISNULL(SUM(CASE WHEN MONTH(created_at) = MONTH(GETDATE()) AND YEAR(created_at) = YEAR(GETDATE()) 
                    THEN total_amount ELSE 0 END), 0) as monthly_revenue
            FROM Orders WHERE status != 'cancelled'
        `);

        // Tổng đơn hàng
        const ordersResult = await pool.request().query(`
            SELECT 
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed_orders,
                SUM(CASE WHEN status = 'shipping' THEN 1 ELSE 0 END) as shipping_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders
            FROM Orders
        `);

        // Tổng người dùng
        const usersResult = await pool.request().query(`
            SELECT COUNT(*) as total_users FROM Users WHERE role = 'customer'
        `);

        // Tổng sản phẩm
        const productsResult = await pool.request().query(`
            SELECT 
                COUNT(*) as total_products,
                SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) as active_products
            FROM Products
        `);

        // Doanh thu 7 ngày gần nhất
        const weeklyRevenueResult = await pool.request().query(`
            SELECT 
                CAST(created_at AS DATE) as date,
                SUM(total_amount) as revenue,
                COUNT(*) as orders
            FROM Orders
            WHERE created_at >= DATEADD(day, -7, GETDATE())
            AND status != 'cancelled'
            GROUP BY CAST(created_at AS DATE)
            ORDER BY date
        `);

        // Top sản phẩm bán chạy nhất
        const topProductsResult = await pool.request().query(`
            SELECT TOP 5
                p.id, p.name, p.image, p.price,
                SUM(oi.quantity) as total_sold,
                SUM(oi.quantity * oi.unit_price) as total_revenue
            FROM OrderItems oi
            JOIN Products p ON oi.product_id = p.id
            JOIN Orders o ON oi.order_id = o.id
            WHERE o.status != 'cancelled'
            GROUP BY p.id, p.name, p.image, p.price
            ORDER BY total_sold DESC
        `);

        // Đơn hàng mới nhất
        const recentOrdersResult = await pool.request().query(`
            SELECT TOP 10
                o.id, o.total_amount, o.status, o.created_at,
                u.name as customer_name
            FROM Orders o
            JOIN Users u ON o.user_id = u.id
            ORDER BY o.created_at DESC
        `);

        res.json({
            success: true,
            data: {
                revenue: revenueResult.recordset[0],
                orders: ordersResult.recordset[0],
                users: usersResult.recordset[0],
                products: productsResult.recordset[0],
                weeklyRevenue: weeklyRevenueResult.recordset,
                topProducts: topProductsResult.recordset,
                recentOrders: recentOrdersResult.recordset,
            }
        });

    } catch (err) {
        console.error('Admin stats error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * GET /api/admin/users
 * Lấy danh sách tất cả người dùng
 */
router.get('/users', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();
        const { page = 1, limit = 20, search } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let whereClause = "WHERE role = 'customer'";
        let request = pool.request()
            .input('offset', sql.Int, offset)
            .input('limit', sql.Int, parseInt(limit));

        if (search) {
            whereClause += ' AND (name LIKE @search OR email LIKE @search)';
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        const result = await request.query(`
            SELECT 
                u.id, u.name, u.email, u.phone, u.is_active, u.created_at, u.last_login,
                COUNT(o.id) as order_count,
                ISNULL(SUM(o.total_amount), 0) as total_spent
            FROM Users u
            LEFT JOIN Orders o ON u.id = o.user_id AND o.status != 'cancelled'
            ${whereClause}
            GROUP BY u.id, u.name, u.email, u.phone, u.is_active, u.created_at, u.last_login
            ORDER BY u.created_at DESC
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error('Admin get users error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/admin/users/:id/toggle
 * Khóa / mở khóa tài khoản người dùng
 */
router.put('/users/:id/toggle', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('UPDATE Users SET is_active = ~is_active WHERE id = @id');

        res.json({ success: true, message: 'Đã cập nhật trạng thái tài khoản.' });

    } catch (err) {
        console.error('Toggle user error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * GET /api/admin/categories
 * Lấy / quản lý danh mục
 */
router.get('/categories', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT c.*, COUNT(p.id) as product_count
            FROM Categories c
            LEFT JOIN Products p ON c.id = p.category_id AND p.is_available = 1
            GROUP BY c.id, c.name, c.slug
            ORDER BY c.id
        `);
        res.json({ success: true, data: result.recordset });
    } catch (err) {
        console.error('Admin categories error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

module.exports = router;
