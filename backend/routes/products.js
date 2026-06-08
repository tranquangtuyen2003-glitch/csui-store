const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/db');
const { verifyToken, isAdmin, optionalToken } = require('../middleware/auth');

// =============================================
// PRODUCTS ROUTES - Quản lý sản phẩm
// =============================================

/**
 * GET /api/products
 * Lấy danh sách sản phẩm có filter, sort, pagination
 * Query params: category, page, limit, sort, search, badge
 */
router.get('/', optionalToken, async (req, res) => {
    try {
        const pool = await getPool();
        const { category, page = 1, limit = 12, sort = 'newest', search, badge } = req.query;

        let whereConditions = ['p.is_available = 1'];
        const inputs = [];

        if (category) {
            whereConditions.push('c.slug = @category');
            inputs.push({ name: 'category', type: sql.NVarChar, value: category });
        }
        if (search) {
            whereConditions.push('p.name LIKE @search');
            inputs.push({ name: 'search', type: sql.NVarChar, value: `%${search}%` });
        }
        if (badge) {
            whereConditions.push('EXISTS (SELECT 1 FROM ProductBadges pb WHERE pb.product_id = p.id AND pb.badge = @badge)');
            inputs.push({ name: 'badge', type: sql.NVarChar, value: badge });
        }

        const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

        let orderBy = 'p.created_at DESC'; // newest
        if (sort === 'price_asc') orderBy = 'p.price ASC';
        else if (sort === 'price_desc') orderBy = 'p.price DESC';
        else if (sort === 'name') orderBy = 'p.name ASC';

        const offset = (parseInt(page) - 1) * parseInt(limit);

        // Đếm tổng số sản phẩm
        let countQuery = pool.request();
        inputs.forEach(i => countQuery.input(i.name, i.type, i.value));
        const countResult = await countQuery.query(`
            SELECT COUNT(*) as total
            FROM Products p
            LEFT JOIN Categories c ON p.category_id = c.id
            ${whereClause}
        `);
        const total = countResult.recordset[0].total;

        // Lấy sản phẩm theo trang
        let productQuery = pool.request()
            .input('offset', sql.Int, offset)
            .input('limit', sql.Int, parseInt(limit));
        inputs.forEach(i => productQuery.input(i.name, i.type, i.value));

        const productResult = await productQuery.query(`
            SELECT 
                p.id, p.name, p.price, p.old_price, p.image, p.hover_image,
                p.description, p.is_available, p.created_at,
                c.id as category_id, c.name as category_name, c.slug as category_slug
            FROM Products p
            LEFT JOIN Categories c ON p.category_id = c.id
            ${whereClause}
            ORDER BY ${orderBy}
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

        // Gắn badges và sizes vào từng sản phẩm
        const products = await enrichProducts(pool, productResult.recordset);

        res.json({
            success: true,
            data: products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (err) {
        console.error('Get products error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * GET /api/products/:id
 * Lấy chi tiết 1 sản phẩm
 */
router.get('/:id', optionalToken, async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                SELECT 
                    p.id, p.name, p.price, p.old_price, p.image, p.hover_image,
                    p.description, p.is_available, p.created_at,
                    c.id as category_id, c.name as category_name, c.slug as category_slug
                FROM Products p
                LEFT JOIN Categories c ON p.category_id = c.id
                WHERE p.id = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
        }

        const products = await enrichProducts(pool, result.recordset);
        res.json({ success: true, data: products[0] });

    } catch (err) {
        console.error('Get product error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * POST /api/products
 * Thêm sản phẩm mới (Admin only)
 */
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const { name, price, old_price, image, hover_image, description, category_id, sizes, badges } = req.body;

        if (!name || !price || !category_id) {
            return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc: tên, giá, danh mục.' });
        }

        const pool = await getPool();

        // Thêm sản phẩm
        const result = await pool.request()
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18, 0), price)
            .input('old_price', sql.Decimal(18, 0), old_price || null)
            .input('image', sql.NVarChar, image || null)
            .input('hover_image', sql.NVarChar, hover_image || null)
            .input('description', sql.NVarChar(sql.MAX), description || null)
            .input('category_id', sql.Int, category_id)
            .query(`
                INSERT INTO Products (name, price, old_price, image, hover_image, description, category_id, is_available, created_at)
                OUTPUT INSERTED.id
                VALUES (@name, @price, @old_price, @image, @hover_image, @description, @category_id, 1, GETDATE())
            `);

        const newId = result.recordset[0].id;

        // Thêm sizes
        if (sizes && sizes.length > 0) {
            for (const size of sizes) {
                await pool.request()
                    .input('product_id', sql.Int, newId)
                    .input('size', sql.NVarChar, size)
                    .query('INSERT INTO ProductSizes (product_id, size) VALUES (@product_id, @size)');
            }
        }

        // Thêm badges
        if (badges && badges.length > 0) {
            for (const badge of badges) {
                await pool.request()
                    .input('product_id', sql.Int, newId)
                    .input('badge', sql.NVarChar, badge)
                    .query('INSERT INTO ProductBadges (product_id, badge) VALUES (@product_id, @badge)');
            }
        }

        res.status(201).json({ success: true, message: 'Thêm sản phẩm thành công.', data: { id: newId } });

    } catch (err) {
        console.error('Create product error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * PUT /api/products/:id
 * Cập nhật sản phẩm (Admin only)
 */
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const { name, price, old_price, image, hover_image, description, category_id, is_available, sizes, badges } = req.body;
        const pool = await getPool();

        await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18, 0), price)
            .input('old_price', sql.Decimal(18, 0), old_price || null)
            .input('image', sql.NVarChar, image || null)
            .input('hover_image', sql.NVarChar, hover_image || null)
            .input('description', sql.NVarChar(sql.MAX), description || null)
            .input('category_id', sql.Int, category_id)
            .input('is_available', sql.Bit, is_available !== undefined ? is_available : 1)
            .query(`
                UPDATE Products SET
                    name = @name, price = @price, old_price = @old_price,
                    image = @image, hover_image = @hover_image, description = @description,
                    category_id = @category_id, is_available = @is_available
                WHERE id = @id
            `);

        // Cập nhật sizes (xóa cũ, thêm mới)
        if (sizes) {
            await pool.request().input('pid', sql.Int, req.params.id)
                .query('DELETE FROM ProductSizes WHERE product_id = @pid');
            for (const size of sizes) {
                await pool.request()
                    .input('product_id', sql.Int, req.params.id)
                    .input('size', sql.NVarChar, size)
                    .query('INSERT INTO ProductSizes (product_id, size) VALUES (@product_id, @size)');
            }
        }

        // Cập nhật badges
        if (badges) {
            await pool.request().input('pid', sql.Int, req.params.id)
                .query('DELETE FROM ProductBadges WHERE product_id = @pid');
            for (const badge of badges) {
                await pool.request()
                    .input('product_id', sql.Int, req.params.id)
                    .input('badge', sql.NVarChar, badge)
                    .query('INSERT INTO ProductBadges (product_id, badge) VALUES (@product_id, @badge)');
            }
        }

        res.json({ success: true, message: 'Cập nhật sản phẩm thành công.' });

    } catch (err) {
        console.error('Update product error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

/**
 * DELETE /api/products/:id
 * Xóa sản phẩm (Admin only) - Soft delete
 */
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('UPDATE Products SET is_available = 0 WHERE id = @id');

        res.json({ success: true, message: 'Đã ẩn sản phẩm khỏi cửa hàng.' });
    } catch (err) {
        console.error('Delete product error:', err);
        res.status(500).json({ success: false, message: 'Lỗi server.' });
    }
});

// =============================================
// Hàm hỗ trợ: Gắn badges và sizes vào sản phẩm
// =============================================
async function enrichProducts(pool, products) {
    if (products.length === 0) return [];

    const ids = products.map(p => p.id);
    const idList = ids.join(',');

    // Lấy tất cả sizes
    const sizesResult = await pool.request()
        .query(`SELECT product_id, size FROM ProductSizes WHERE product_id IN (${idList})`);

    // Lấy tất cả badges
    const badgesResult = await pool.request()
        .query(`SELECT product_id, badge FROM ProductBadges WHERE product_id IN (${idList})`);

    // Map vào từng sản phẩm
    return products.map(p => ({
        ...p,
        sizes: sizesResult.recordset.filter(s => s.product_id === p.id).map(s => s.size),
        badges: badgesResult.recordset.filter(b => b.product_id === p.id).map(b => b.badge),
    }));
}

module.exports = router;
