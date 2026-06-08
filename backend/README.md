# 🚀 C SỦI BACKEND - Hướng Dẫn Sử Dụng

## 📁 Cấu trúc thư mục

```
backend/
├── config/
│   └── db.js               ← Cấu hình kết nối SQL Server
├── database/
│   ├── schema.sql          ← Tạo bảng database (chạy trước)
│   └── seed.sql            ← Nhập dữ liệu mẫu (chạy sau)
├── middleware/
│   └── auth.js             ← Xác thực JWT
├── routes/
│   ├── auth.js             ← Đăng ký / Đăng nhập
│   ├── products.js         ← Sản phẩm
│   ├── orders.js           ← Đơn hàng
│   ├── cart.js             ← Giỏ hàng
│   ├── wishlist.js         ← Yêu thích
│   └── admin.js            ← Quản trị
├── .env                    ← ⚠️ Cấu hình kết nối (TỰ SỬA FILE NÀY)
├── .env.example            ← Template hướng dẫn
├── server.js               ← File khởi động chính
└── package.json
```

---

## ⚙️ BƯỚC 1: Cấu hình kết nối database

Mở file `.env` và chỉnh sửa:

```env
# Tên server SQL Server của bạn
DB_SERVER=localhost\SQLEXPRESS   ← Đổi thành tên server của bạn
DB_DATABASE=csui_store

# Nếu dùng Windows Authentication (phổ biến)
DB_WINDOWS_AUTH=true

# Nếu dùng SQL Server Authentication
DB_WINDOWS_AUTH=false
DB_USER=sa
DB_PASSWORD=mật_khẩu_của_bạn
```

---

## 🗄️ BƯỚC 2: Tạo database trong SQL Server

1. Mở **SQL Server Management Studio (SSMS)**
2. Kết nối vào server của bạn
3. Mở file `database/schema.sql` → **Execute** (F5)
4. Mở file `database/seed.sql` → **Execute** (F5)

**Tài khoản mẫu sau khi seed:**
| Email | Mật khẩu | Quyền |
|-------|---------|-------|
| admin@csui.vn | password | Admin |
| khach@gmail.com | 123456 | Khách hàng |

---

## ▶️ BƯỚC 3: Chạy server

```powershell
# Mở terminal trong thư mục backend/
npm run dev    # Chế độ dev (tự reload khi sửa code)
# hoặc
npm start      # Chế độ production
```

Server sẽ chạy tại: **http://localhost:5000**

---

## 📡 Danh sách API

| Method | URL | Mô tả | Cần đăng nhập |
|--------|-----|-------|---------------|
| GET | `/api/products` | Lấy danh sách sản phẩm | Không |
| GET | `/api/products/:id` | Chi tiết sản phẩm | Không |
| POST | `/api/auth/register` | Đăng ký | Không |
| POST | `/api/auth/login` | Đăng nhập | Không |
| GET | `/api/auth/me` | Thông tin bản thân | ✅ |
| GET | `/api/cart` | Xem giỏ hàng | ✅ |
| POST | `/api/cart` | Thêm vào giỏ | ✅ |
| GET | `/api/orders` | Lịch sử đơn hàng | ✅ |
| POST | `/api/orders` | Đặt hàng | ✅ |
| GET | `/api/wishlist` | Danh sách yêu thích | ✅ |
| POST | `/api/wishlist/toggle` | Toggle yêu thích | ✅ |
| GET | `/api/admin/stats` | Thống kê admin | ✅ Admin |

---

## 🔑 Cách gọi API từ Frontend

```javascript
const API_URL = 'http://localhost:5000/api';

// Đăng nhập và lưu token
async function login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
        localStorage.setItem('csui_token', data.token);
    }
    return data;
}

// Gọi API có xác thực
async function getCart() {
    const token = localStorage.getItem('csui_token');
    const res = await fetch(`${API_URL}/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
}
```

---

## 🛠️ Khi gặp lỗi kết nối database

1. Kiểm tra SQL Server đang chạy: Mở **Services** → tìm `SQL Server (SQLEXPRESS)` → Start
2. Kiểm tra tên server: Mở SSMS → xem tên hiển thị ở ô "Server name"
3. Chạy `schema.sql` trong SSMS trước khi chạy server
