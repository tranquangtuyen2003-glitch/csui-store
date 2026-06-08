const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// =============================================
// ORDERS ROUTES - Quản lý đơn hàng
// =============================================

/**
 * GET /api/orders
 * Lấy lịch sử đơn hàng của user hiện tại
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query(`
                SELECT 
                    o.id, o.total_amount, o.status, o.payment_method,
                    o.shipping_address, o.note, o.created_at,
                    COUNT(oi.id) as item_count
                FROM Orders o
                LEFT JOIN OrderItems oi ON o.id = oi.order_id
                WHERE o.user_id = @user_id
                GROUP BY o.id, o.total_amount, o.status, o.payment_method,
                         o.shipping_address, o.note, o.created_at
                ORDER BY o.created_at DESC
            `);

        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error('Get orders error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * GET /api/orders/:id
 * Lấy chi tiết 1 đơn hàng
 */
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const pool = await getPool();

        // Lấy thông tin đơn hàng
        const orderResult = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('user_id', sql.Int, req.user.id)
            .query(`
                SELECT o.*, u.name as customer_name, u.email as customer_email
                FROM Orders o
                JOIN Users u ON o.user_id = u.id
                WHERE o.id = @id AND (o.user_id = @user_id OR 'admin' = 'admin')
            `);

        if (orderResult.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
        }

        // Kiểm tra quyền: chỉ xem được đơn của mình (trừ admin)
        const order = orderResult.recordset[0];
        if (order.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Bạn không có quyền xem đơn hàng này.' });
        }

        // Lấy chi tiết sản phẩm trong đơn
        const itemsResult = await pool.request()
            .input('order_id', sql.Int, req.params.id)
            .query(`
                SELECT oi.id, oi.product_id, oi.size, oi.quantity, oi.unit_price,
                       p.name as product_name, p.image as product_image
                FROM OrderItems oi
                JOIN Products p ON oi.product_id = p.id
                WHERE oi.order_id = @order_id
            `);

        res.json({
            success: true,
            data: { ...order, items: itemsResult.recordset }
        });

    } catch (err) {
        console.error('Get order detail error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * POST /api/orders
 * Tạo đơn hàng mới từ giỏ hàng
 */
router.post('/', verifyToken, async (req, res) => {
    try {
        const { items, shipping_address, payment_method, note } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Giỏ hàng trống.' });
        }
        if (!shipping_address) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập địa chỉ giao hàng.' });
        }

        const pool = await getPool();

        // Tính tổng tiền và kiểm tra sản phẩm
        let totalAmount = 0;
        const validatedItems = [];

        for (const item of items) {
            const productResult = await pool.request()
                .input('id', sql.Int, item.product_id)
                .query('SELECT id, name, price, is_available FROM Products WHERE id = @id');

            if (productResult.recordset.length === 0 || !productResult.recordset[0].is_available) {
                return res.status(400).json({
                    success: false,
                    message: `Sản phẩm ID ${item.product_id} không tồn tại hoặc đã ngưng bán.`
                });
            }

            const product = productResult.recordset[0];
            const unitPrice = product.price;
            totalAmount += unitPrice * item.quantity;

            validatedItems.push({
                product_id: item.product_id,
                size: item.size || 'Freesize',
                quantity: item.quantity,
                unit_price: unitPrice,
            });
        }

        // Tạo đơn hàng
        const orderResult = await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .input('total_amount', sql.Decimal(18, 0), totalAmount)
            .input('shipping_address', sql.NVarChar(sql.MAX), shipping_address)
            .input('payment_method', sql.NVarChar, payment_method || 'COD')
            .input('note', sql.NVarChar(sql.MAX), note || null)
            .query(`
                INSERT INTO Orders (user_id, total_amount, status, payment_method, shipping_address, note, created_at)
                OUTPUT INSERTED.id
                VALUES (@user_id, @total_amount, 'pending', @payment_method, @shipping_address, @note, GETDATE())
            `);

        const orderId = orderResult.recordset[0].id;

        // Thêm các sản phẩm vào OrderItems
        for (const item of validatedItems) {
            await pool.request()
                .input('order_id', sql.Int, orderId)
                .input('product_id', sql.Int, item.product_id)
                .input('size', sql.NVarChar, item.size)
                .input('quantity', sql.Int, item.quantity)
                .input('unit_price', sql.Decimal(18, 0), item.unit_price)
                .query(`
                    INSERT INTO OrderItems (order_id, product_id, size, quantity, unit_price)
                    VALUES (@order_id, @product_id, @size, @quantity, @unit_price)
                `);
        }

        // Xóa giỏ hàng sau khi đặt hàng (nếu dùng server-side cart)
        await pool.request()
            .input('user_id', sql.Int, req.user.id)
            .query('DELETE FROM Cart WHERE user_id = @user_id');

        res.status(201).json({
            success: true,
            message: 'Đặt hàng thành công! Cảm ơn bạn đã mua hàng tại C Sủi.',
            data: { orderId, totalAmount }
        });

    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/orders/:id/status
 * Cập nhật trạng thái đơn hàng (Admin only)
 * Status: pending | confirmed | shipping | delivered | cancelled
 */
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ.' });
        }

        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('status', sql.NVarChar, status)
            .query('UPDATE Orders SET status = @status WHERE id = @id');

        res.json({ success: true, message: `Đã cập nhật trạng thái đơn hàng thành "${status}".` });

    } catch (err) {
        console.error('Update order status error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * GET /api/orders/all (Admin)
 * Lấy tất cả đơn hàng - dành cho Admin
 */
router.get('/all/list', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();
        const { status, page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let whereClause = '';
        let request = pool.request()
            .input('offset', sql.Int, offset)
            .input('limit', sql.Int, parseInt(limit));

        if (status) {
            whereClause = 'WHERE o.status = @status';
            request.input('status', sql.NVarChar, status);
        }

        const result = await request.query(`
            SELECT 
                o.id, o.total_amount, o.status, o.payment_method,
                o.shipping_address, o.created_at,
                u.name as customer_name, u.email as customer_email,
                COUNT(oi.id) as item_count
            FROM Orders o
            JOIN Users u ON o.user_id = u.id
            LEFT JOIN OrderItems oi ON o.id = oi.order_id
            ${whereClause}
            GROUP BY o.id, o.total_amount, o.status, o.payment_method,
                     o.shipping_address, o.created_at, u.name, u.email
            ORDER BY o.created_at DESC
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

        res.json({ success: true, data: result.recordset });

    } catch (err) {
        console.error('Admin get orders error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

module.exports = router;
