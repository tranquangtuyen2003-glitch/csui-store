// ==========================================
// MOCK DATABASE - CƠ SỞ DỮ LIỆU ẢO (Sử dụng hình ảnh gốc)
// ==========================================

const MOCK_CATEGORIES = [
    { id: 1, name: "T-Shirts", slug: "tshirt" },
    { id: 2, name: "Hoodies", slug: "hoodie" },
    { id: 3, name: "Jackets", slug: "jacket" },
    { id: 4, name: "Pants", slug: "pants" },
    { id: 5, name: "Accessories", slug: "accessories" }
];

// Hàm phụ để đảm bảo đường dẫn ảnh hoạt động đúng ở mọi trang
function getImgPath(filename) {
    const path = window.location.pathname;
    if (path.endsWith('TrangChu.html') || path.endsWith('SanPham.html') || path.endsWith('LichSuDonHang.html') || path.endsWith('/')) {
        return `./img/${filename}`;
    }
    return `../img/${filename}`;
}

const MOCK_PRODUCTS = [
    // T-SHIRTS
    {
        id: 101,
        name: "C SỦI BASIC TEE - BLACK",
        price: 350000,
        oldPrice: null,
        categoryId: 1,
        categorySlug: "tshirt",
        image: "tshirt1.webp",
        hoverImage: "tshirt2.webp",
        badges: ["NEW"],
        description: "Áo thun basic form rộng chuẩn đường phố. Chất liệu cotton 100% thoáng mát.",
        sizes: ["S", "M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 102,
        name: "YOUR SHADOW TEE - CREAM",
        price: 420000,
        oldPrice: 500000,
        categoryId: 1,
        categorySlug: "tshirt",
        image: "tshirt3.webp",
        hoverImage: "tshirt4.webp",
        badges: ["SALE", "HOT"],
        description: "Điểm nhấn từ họa tiết in lụa sắc nét. Chất liệu premium dày dặn.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 103,
        name: "OVERSIZE GRAFFITI TEE",
        price: 380000,
        oldPrice: null,
        categoryId: 1,
        categorySlug: "tshirt",
        image: "product1.png",
        hoverImage: "product2.png",
        badges: ["TREND"],
        description: "Phong cách đường phố mạnh mẽ với họa tiết đặc trưng.",
        sizes: ["S", "M", "L"],
        isAvailable: true
    },

    // HOODIES
    {
        id: 201,
        name: "NON STANDARD ZIP HOODIE",
        price: 750000,
        oldPrice: null,
        categoryId: 2,
        categorySlug: "hoodie",
        image: "hoodie.jpg",
        hoverImage: "Anh.jpg",
        badges: ["HOT"],
        description: "Hoodie zip với khóa kéo 2 chiều kim loại. Giữ ấm cực tốt.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 202,
        name: "C SỦI SIGNATURE HOODIE",
        price: 680000,
        oldPrice: 850000,
        categoryId: 2,
        categorySlug: "hoodie",
        image: "Doanh.jpg",
        hoverImage: "Sáng.jpg",
        badges: ["SALE"],
        description: "Mẫu hoodie logo basic kinh điển, không bao giờ lỗi thời.",
        sizes: ["S", "M", "L", "XL"],
        isAvailable: true
    },

    // JACKETS
    {
        id: 301,
        name: "PREMIUM BOMBER JACKET VER 2",
        price: 950000,
        oldPrice: 1200000,
        categoryId: 3,
        categorySlug: "jacket",
        image: "winetr.jpg",
        hoverImage: "winter 2.jpg",
        badges: ["SALE", "HOT"],
        description: "Áo khoác bomber phiên bản giới hạn. Chống nước nhẹ.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 302,
        name: "LEATHER VARSITY JACKET",
        price: 1500000,
        oldPrice: null,
        categoryId: 3,
        categorySlug: "jacket",
        image: "Tuyến.jpg",
        hoverImage: "Xoàn.jpg",
        badges: ["PREMIUM"],
        description: "Áo khoác bóng chày siêu ngầu.",
        sizes: ["L", "XL"],
        isAvailable: true
    },
    {
        id: 401,
        name: "WARU BAGGY JEANS",
        price: 650000,
        oldPrice: null,
        categoryId: 4,
        categorySlug: "pants",
        image: "mtp.jpg",
        hoverImage: null,
        badges: ["NEW"],
        description: "Quần jean cá tính, thoải mái.",
        sizes: ["28", "30", "32", "34"],
        isAvailable: true
    },
    {
        id: 104,
        name: "C SỦI RETRO TEE - ACID WASH",
        price: 390000,
        oldPrice: 450000,
        categoryId: 1,
        categorySlug: "tshirt",
        image: "tshirt1.webp",
        hoverImage: "tshirt2.webp",
        badges: ["SALE"],
        description: "Áo thun phong cách Retro với chất wash bụi bặm.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 105,
        name: "STREETWEAR OVERSIZE TEE",
        price: 360000,
        oldPrice: null,
        categoryId: 1,
        categorySlug: "tshirt",
        image: "tshirt3.webp",
        hoverImage: "tshirt4.webp",
        badges: ["NEW"],
        description: "Áo thun form rộng mang tính biểu tượng streetwear.",
        sizes: ["S", "M", "L"],
        isAvailable: true
    },
    {
        id: 203,
        name: "HEAVYWEIGHT STREET HOODIE",
        price: 790000,
        oldPrice: null,
        categoryId: 2,
        categorySlug: "hoodie",
        image: "hoodie.jpg",
        hoverImage: "Anh.jpg",
        badges: ["TREND"],
        description: "Hoodie nỉ bông siêu dày giữ nhiệt cực tốt.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 303,
        name: "C SỦI RACING JACKET",
        price: 980000,
        oldPrice: 1350000,
        categoryId: 3,
        categorySlug: "jacket",
        image: "winetr.jpg",
        hoverImage: "winter 2.jpg",
        badges: ["SALE"],
        description: "Áo khoác racing thể thao cực ngầu.",
        sizes: ["M", "L", "XL"],
        isAvailable: true
    },
    {
        id: 402,
        name: "SLIM FIT CARGO PANTS",
        price: 580000,
        oldPrice: null,
        categoryId: 4,
        categorySlug: "pants",
        image: "mtp.jpg",
        hoverImage: null,
        badges: ["HOT"],
        description: "Quần cargo túi hộp năng động, cá tính.",
        sizes: ["28", "30", "32"],
        isAvailable: true
    },
    {
        id: 501,
        name: "C SỦI CLASSIC BEANIE",
        price: 220000,
        oldPrice: null,
        categoryId: 5,
        categorySlug: "accessories",
        image: "Xoàn.jpg",
        hoverImage: null,
        badges: ["NEW"],
        description: "Mũ len beanie giữ ấm phong cách tối giản.",
        sizes: ["Freesize"],
        isAvailable: true
    },
    {
        id: 502,
        name: "STREETWEAR BACKPACK",
        price: 490000,
        oldPrice: 600000,
        categoryId: 5,
        categorySlug: "accessories",
        image: "Sáng.jpg",
        hoverImage: null,
        badges: ["SALE"],
        description: "Balo thời trang đa năng, chống thấm nước.",
        sizes: ["Freesize"],
        isAvailable: true
    }
];

// Map lại mảng với đường dẫn ảnh chuẩn
const mappedProducts = MOCK_PRODUCTS.map(p => ({
    ...p,
    image: getImgPath(p.image),
    hoverImage: p.hoverImage ? getImgPath(p.hoverImage) : null
}));

// Xuất các biến này ra window để truy cập từ bất kì đâu
window.MOCK_CATEGORIES = MOCK_CATEGORIES;
window.MOCK_PRODUCTS = mappedProducts;
