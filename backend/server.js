require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');

// =============================================
// KHỞI TẠO SERVER - C SỦI OFFICIAL BACKEND
// =============================================

const app = express();
const PORT = process.env.PORT || 5000;

// =============================================
// MIDDLEWARE
// =============================================

// Cho phép frontend gọi API (CORS)
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
        'http://localhost:5500',
        'http://127.0.0.1:3000',
        'http://localhost:3000',
        'null' // Cho phép mở file HTML trực tiếp
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parse JSON body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================================
// ROUTES
// =============================================
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/admin',    require('./routes/admin'));

// =============================================
// ROUTE KIỂM TRA (Health Check)
// =============================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🚀 C Sủi Official API đang chạy!',
        version: '1.0.0',
        endpoints: {
            auth:     '/api/auth',
            products: '/api/products',
            orders:   '/api/orders',
            cart:     '/api/cart',
            wishlist: '/api/wishlist',
            admin:    '/api/admin',
        }
    });
});

app.get('/api/health', (req, res) => {
    res.json({ success: true, status: 'OK', timestamp: new Date() });
});

// =============================================
// XỬ LÝ ROUTE KHÔNG TỒN TẠI
// =============================================
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} không tồn tại.` });
});

// =============================================
// XỬ LÝ LỖI TOÀN CỤC
// =============================================
app.use((err, req, res, next) => {
    console.error('❌ Lỗi không xử lý được:', err);
    res.status(500).json({ success: false, message: 'Lỗi server nội bộ.' });
});

// =============================================
// KHỞI ĐỘNG SERVER
// =============================================
async function startServer() {
    try {
        // Kết nối database trước
        await connectDB();

        // Khởi động server
        app.listen(PORT, () => {
            console.log('');
            console.log('🎉 =========================================');
            console.log('   C SỦI OFFICIAL BACKEND SERVER');
            console.log('=========================================');
            console.log(`   🌐 Server: http://localhost:${PORT}`);
            console.log(`   📋 API Docs: http://localhost:${PORT}/`);
            console.log('=========================================');
            console.log('');
        });

    } catch (err) {
        console.error('❌ Không thể khởi động server:', err.message);
        console.error('');
        console.error('💡 Hướng dẫn sửa lỗi:');
        console.error('   1. Kiểm tra SQL Server đang chạy');
        console.error('   2. Mở file .env và điền đúng thông tin kết nối');
        console.error('   3. Chạy schema.sql trong SSMS trước');
        process.exit(1);
    }
}

startServer();
