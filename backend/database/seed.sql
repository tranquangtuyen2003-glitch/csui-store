-- =============================================
-- SEED DATA - Dữ liệu mẫu cho C SỦI STORE
-- Chạy file này SAU KHI đã chạy schema.sql
-- =============================================

USE csui_store;
GO

-- =============================================
-- 1. Tài khoản Admin
-- Password: admin123 (đã mã hóa bcrypt)
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Users WHERE email = 'admin@csui.vn')
BEGIN
    INSERT INTO Users (name, email, password_hash, phone, role, is_active)
    VALUES (
        N'Admin C Sủi',
        'admin@csui.vn',
        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
        '1900 1234',
        'admin',
        1
    );
    PRINT 'Đã tạo tài khoản Admin: admin@csui.vn / password';
END
GO

-- =============================================
-- 2. Tài khoản khách hàng mẫu
-- Password: 123456 (đã mã hóa bcrypt)
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Users WHERE email = 'khach@gmail.com')
BEGIN
    INSERT INTO Users (name, email, password_hash, phone, role, is_active)
    VALUES (
        N'Nguyễn Văn A',
        'khach@gmail.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh8y', -- password: 123456
        '0901234567',
        'customer',
        1
    );
    PRINT 'Đã tạo tài khoản khách hàng: khach@gmail.com / 123456';
END
GO

-- =============================================
-- 3. Danh mục sản phẩm
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Categories WHERE slug = 'tshirt')
BEGIN
    INSERT INTO Categories (name, slug) VALUES
        (N'T-Shirts',       'tshirt'),
        (N'Hoodies',        'hoodie'),
        (N'Jackets',        'jacket'),
        (N'Pants',          'pants'),
        (N'Accessories',    'accessories');
    PRINT 'Đã tạo 5 danh mục sản phẩm';
END
GO

-- =============================================
-- 4. Sản phẩm (dữ liệu từ mockData.js)
-- =============================================
IF NOT EXISTS (SELECT 1 FROM Products WHERE name = N'C SỦI BASIC TEE - BLACK')
BEGIN
    -- T-Shirts
    INSERT INTO Products (name, price, old_price, image, hover_image, description, category_id, is_available) VALUES
    (N'C SỦI BASIC TEE - BLACK',     350000, NULL,    '../img/tshirt1.webp', '../img/tshirt2.webp', N'Áo thun basic form rộng chuẩn đường phố. Chất liệu cotton 100% thoáng mát.', 1, 1),
    (N'YOUR SHADOW TEE - CREAM',      420000, 500000,  '../img/tshirt3.webp', '../img/tshirt4.webp', N'Điểm nhấn từ họa tiết in lụa sắc nét. Chất liệu premium dày dặn.', 1, 1),
    (N'OVERSIZE GRAFFITI TEE',        380000, NULL,    '../img/product1.png', '../img/product2.png', N'Phong cách đường phố mạnh mẽ với họa tiết đặc trưng.', 1, 1),
    (N'C SỦI RETRO TEE - ACID WASH',  390000, 450000,  '../img/tshirt1.webp', '../img/tshirt2.webp', N'Áo thun phong cách Retro với chất wash bụi bặm.', 1, 1),
    (N'STREETWEAR OVERSIZE TEE',      360000, NULL,    '../img/tshirt3.webp', '../img/tshirt4.webp', N'Áo thun form rộng mang tính biểu tượng streetwear.', 1, 1),

    -- Hoodies
    (N'NON STANDARD ZIP HOODIE',      750000, NULL,    '../img/hoodie.jpg',  '../img/Anh.jpg',  N'Hoodie zip với khóa kéo 2 chiều kim loại. Giữ ấm cực tốt.', 2, 1),
    (N'C SỦI SIGNATURE HOODIE',       680000, 850000,  '../img/Doanh.jpg',  '../img/Sáng.jpg',N'Mẫu hoodie logo basic kinh điển, không bao giờ lỗi thời.', 2, 1),
    (N'HEAVYWEIGHT STREET HOODIE',    790000, NULL,    '../img/hoodie.jpg',  '../img/Anh.jpg',  N'Hoodie nỉ bông siêu dày giữ nhiệt cực tốt.', 2, 1),

    -- Jackets
    (N'PREMIUM BOMBER JACKET VER 2',  950000, 1200000, '../img/winetr.jpg',  '../img/winter 2.jpg', N'Áo khoác bomber phiên bản giới hạn. Chống nước nhẹ.', 3, 1),
    (N'LEATHER VARSITY JACKET',      1500000, NULL,    '../img/Tuyến.jpg',   '../img/Xoàn.jpg',     N'Áo khoác bóng chày siêu ngầu.', 3, 1),
    (N'C SỦI RACING JACKET',          980000, 1350000, '../img/winetr.jpg',  '../img/winter 2.jpg', N'Áo khoác racing thể thao cực ngầu.', 3, 1),

    -- Pants
    (N'WARU BAGGY JEANS',             650000, NULL,    '../img/mtp.jpg', NULL, N'Quần jean cá tính, thoải mái.', 4, 1),
    (N'SLIM FIT CARGO PANTS',         580000, NULL,    '../img/mtp.jpg', NULL, N'Quần cargo túi hộp năng động, cá tính.', 4, 1),

    -- Accessories
    (N'C SỦI CLASSIC BEANIE',         220000, NULL,    '../img/Xoàn.jpg', NULL, N'Mũ len beanie giữ ấm phong cách tối giản.', 5, 1),
    (N'STREETWEAR BACKPACK',          490000, 600000,  '../img/Sáng.jpg', NULL, N'Balo thời trang đa năng, chống thấm nước.', 5, 1);

    PRINT 'Đã thêm 15 sản phẩm';
END
GO

-- =============================================
-- 5. Sizes cho từng sản phẩm
-- =============================================
IF NOT EXISTS (SELECT 1 FROM ProductSizes WHERE product_id = 1)
BEGIN
    -- T-Shirts
    INSERT INTO ProductSizes (product_id, size) VALUES
    (1,'S'),(1,'M'),(1,'L'),(1,'XL'),
    (2,'M'),(2,'L'),(2,'XL'),
    (3,'S'),(3,'M'),(3,'L'),
    (4,'M'),(4,'L'),(4,'XL'),
    (5,'S'),(5,'M'),(5,'L'),
    -- Hoodies
    (6,'M'),(6,'L'),(6,'XL'),
    (7,'S'),(7,'M'),(7,'L'),(7,'XL'),
    (8,'M'),(8,'L'),(8,'XL'),
    -- Jackets
    (9,'M'),(9,'L'),(9,'XL'),
    (10,'L'),(10,'XL'),
    (11,'M'),(11,'L'),(11,'XL'),
    -- Pants
    (12,'28'),(12,'30'),(12,'32'),(12,'34'),
    (13,'28'),(13,'30'),(13,'32'),
    -- Accessories
    (14,'Freesize'),
    (15,'Freesize');

    PRINT 'Đã thêm sizes cho sản phẩm';
END
GO

-- =============================================
-- 6. Badges cho từng sản phẩm
-- =============================================
IF NOT EXISTS (SELECT 1 FROM ProductBadges WHERE product_id = 1)
BEGIN
    INSERT INTO ProductBadges (product_id, badge) VALUES
    (1,'NEW'),
    (2,'SALE'),(2,'HOT'),
    (3,'TREND'),
    (4,'SALE'),
    (5,'NEW'),
    (6,'HOT'),
    (7,'SALE'),
    (8,'TREND'),
    (9,'SALE'),(9,'HOT'),
    (10,'PREMIUM'),
    (11,'SALE'),
    (12,'NEW'),
    (13,'HOT'),
    (14,'NEW'),
    (15,'SALE');

    PRINT 'Đã thêm badges cho sản phẩm';
END
GO

PRINT '✅ Seed data hoàn tất!';
PRINT '--------------------------------------------';
PRINT 'Tài khoản Admin:    admin@csui.vn  / password';
PRINT 'Tài khoản Khách:    khach@gmail.com / 123456';
PRINT '--------------------------------------------';
GO
