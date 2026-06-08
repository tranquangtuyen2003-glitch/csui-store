-- =============================================
-- TABASE SCHEMADA - C SỦI OFFICIAL STORE
-- Chạy file này trong SQL Server Management Studio (SSMS)
-- =============================================

-- Tạo database nếu chưa có
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'csui_store')
BEGIN
    CREATE DATABASE csui_store;
    PRINT 'Đã tạo database csui_store';
END
GO

USE csui_store;
GO

-- =============================================
-- BẢNG 1: Users - Tài khoản người dùng
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
BEGIN
    CREATE TABLE Users (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        name            NVARCHAR(100)   NOT NULL,
        email           NVARCHAR(150)   NOT NULL UNIQUE,
        password_hash   NVARCHAR(255)   NOT NULL,
        phone           NVARCHAR(20)    NULL,
        role            NVARCHAR(20)    NOT NULL DEFAULT 'customer', -- 'customer' | 'admin'
        is_active       BIT             NOT NULL DEFAULT 1,
        last_login      DATETIME        NULL,
        created_at      DATETIME        NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Đã tạo bảng Users';
END
GO

-- =============================================
-- BẢNG 2: Categories - Danh mục sản phẩm
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Categories' AND xtype='U')
BEGIN
    CREATE TABLE Categories (
        id      INT IDENTITY(1,1) PRIMARY KEY,
        name    NVARCHAR(100)   NOT NULL,
        slug    NVARCHAR(100)   NOT NULL UNIQUE
    );
    PRINT 'Đã tạo bảng Categories';
END
GO

-- =============================================
-- BẢNG 3: Products - Sản phẩm
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Products' AND xtype='U')
BEGIN
    CREATE TABLE Products (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        name            NVARCHAR(200)       NOT NULL,
        price           DECIMAL(18,0)       NOT NULL,
        old_price       DECIMAL(18,0)       NULL,
        image           NVARCHAR(500)       NULL,
        hover_image     NVARCHAR(500)       NULL,
        description     NVARCHAR(MAX)       NULL,
        category_id     INT                 NOT NULL REFERENCES Categories(id),
        is_available    BIT                 NOT NULL DEFAULT 1,
        created_at      DATETIME            NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Đã tạo bảng Products';
END
GO

-- =============================================
-- BẢNG 4: ProductSizes - Kích cỡ sản phẩm
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ProductSizes' AND xtype='U')
BEGIN
    CREATE TABLE ProductSizes (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        product_id  INT             NOT NULL REFERENCES Products(id) ON DELETE CASCADE,
        size        NVARCHAR(20)    NOT NULL
    );
    PRINT 'Đã tạo bảng ProductSizes';
END
GO

-- =============================================
-- BẢNG 5: ProductBadges - Badge sản phẩm (NEW, HOT, SALE...)
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ProductBadges' AND xtype='U')
BEGIN
    CREATE TABLE ProductBadges (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        product_id  INT             NOT NULL REFERENCES Products(id) ON DELETE CASCADE,
        badge       NVARCHAR(50)    NOT NULL  -- 'NEW' | 'HOT' | 'SALE' | 'TREND' | 'PREMIUM'
    );
    PRINT 'Đã tạo bảng ProductBadges';
END
GO

-- =============================================
-- BẢNG 6: Orders - Đơn hàng
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Orders' AND xtype='U')
BEGIN
    CREATE TABLE Orders (
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        user_id             INT                 NOT NULL REFERENCES Users(id),
        total_amount        DECIMAL(18,0)       NOT NULL,
        status              NVARCHAR(30)        NOT NULL DEFAULT 'pending',
        -- status: pending | confirmed | shipping | delivered | cancelled
        payment_method      NVARCHAR(50)        NOT NULL DEFAULT 'COD',
        -- payment: COD | banking | momo | vnpay
        shipping_address    NVARCHAR(MAX)       NOT NULL,
        note                NVARCHAR(MAX)       NULL,
        created_at          DATETIME            NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Đã tạo bảng Orders';
END
GO

-- =============================================
-- BẢNG 7: OrderItems - Chi tiết đơn hàng
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='OrderItems' AND xtype='U')
BEGIN
    CREATE TABLE OrderItems (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        order_id    INT             NOT NULL REFERENCES Orders(id) ON DELETE CASCADE,
        product_id  INT             NOT NULL REFERENCES Products(id),
        size        NVARCHAR(20)    NOT NULL DEFAULT 'Freesize',
        quantity    INT             NOT NULL DEFAULT 1,
        unit_price  DECIMAL(18,0)  NOT NULL  -- Giá tại thời điểm mua
    );
    PRINT 'Đã tạo bảng OrderItems';
END
GO

-- =============================================
-- BẢNG 8: Cart - Giỏ hàng (server-side)
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Cart' AND xtype='U')
BEGIN
    CREATE TABLE Cart (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        user_id     INT             NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
        product_id  INT             NOT NULL REFERENCES Products(id),
        size        NVARCHAR(20)    NOT NULL DEFAULT 'Freesize',
        quantity    INT             NOT NULL DEFAULT 1,
        added_at    DATETIME        NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Đã tạo bảng Cart';
END
GO

-- =============================================
-- BẢNG 9: Wishlist - Danh sách yêu thích
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Wishlist' AND xtype='U')
BEGIN
    CREATE TABLE Wishlist (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        user_id     INT             NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
        product_id  INT             NOT NULL REFERENCES Products(id),
        added_at    DATETIME        NOT NULL DEFAULT GETDATE(),
        UNIQUE(user_id, product_id)
    );
    PRINT 'Đã tạo bảng Wishlist';
END
GO

-- =============================================
-- BẢNG 10: Newsletter - Đăng ký nhận tin
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Newsletter' AND xtype='U')
BEGIN
    CREATE TABLE Newsletter (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        email           NVARCHAR(150)   NOT NULL UNIQUE,
        subscribed_at   DATETIME        NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Đã tạo bảng Newsletter';
END
GO

PRINT '✅ Hoàn tất tạo schema database csui_store!';
GO
