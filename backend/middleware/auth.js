const jwt = require('jsonwebtoken');

// =============================================
// MIDDLEWARE XÁC THỰC JWT
// =============================================

/**
 * Xác thực token JWT từ header Authorization
 * Dùng cho các route cần đăng nhập
 */
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Bạn chưa đăng nhập. Vui lòng đăng nhập để tiếp tục.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Lưu thông tin user vào request
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
            });
        }
        return res.status(403).json({
            success: false,
            message: 'Token không hợp lệ.'
        });
    }
}

/**
 * Kiểm tra quyền Admin
 * Phải dùng sau verifyToken
 */
function isAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Bạn không có quyền truy cập chức năng này.'
        });
    }
    next();
}

/**
 * Token tùy chọn - không bắt buộc đăng nhập
 * Dùng cho các route có thể xem cả khi chưa đăng nhập
 */
function optionalToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        req.user = null;
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
    } catch (err) {
        req.user = null;
    }
    next();
}

module.exports = { verifyToken, isAdmin, optionalToken };
