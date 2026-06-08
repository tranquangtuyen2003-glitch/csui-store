const sql = require('mssql');
require('dotenv').config();

// =============================================
// CẤU HÌNH KẾT NỐI SQL SERVER
// Chỉnh sửa file .env để thay đổi thông tin kết nối
// =============================================

const useWindowsAuth = process.env.DB_WINDOWS_AUTH === 'true';

const config = {
    server: process.env.DB_SERVER || 'localhost\\SQLEXPRESS',
    database: process.env.DB_DATABASE || 'csui_store',
    options: {
        encrypt: false,              // Tắt encryption cho local dev
        trustServerCertificate: true,
        enableArithAbort: true,
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
    },
};

// Windows Authentication hoặc SQL Server Authentication
if (useWindowsAuth) {
    // Dùng trusted connection cho Windows Auth
    config.options.trustedConnection = true;
} else {
    config.user = process.env.DB_USER;
    config.password = process.env.DB_PASSWORD;
}

// Pool kết nối dùng chung
let pool;

async function connectDB() {
    try {
        if (!pool) {
            pool = await sql.connect(config);
            console.log('✅ Đã kết nối SQL Server thành công!');
            console.log(`   Server: ${config.server}`);
            console.log(`   Database: ${config.database}`);
        }
        return pool;
    } catch (err) {
        console.error('❌ Lỗi kết nối SQL Server:', err.message);
        console.error('   Kiểm tra lại file .env và đảm bảo SQL Server đang chạy.');
        throw err;
    }
}

async function getPool() {
    if (!pool) {
        await connectDB();
    }
    return pool;
}

module.exports = { connectDB, getPool, sql };
