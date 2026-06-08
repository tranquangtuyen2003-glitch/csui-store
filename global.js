// ==========================================
// 0. HÀM HIỂN THỊ THÔNG BÁO XỊN (TOAST)
// ==========================================
function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-msg toast-${type}`;

    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-xmark';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => { toast.remove(); }, 3000);
}

// ==========================================
// 1. HÀM QUẢN LÝ TRẠNG THÁI ĐĂNG NHẬP
// ==========================================
function checkLoginState() {
    const isLogged = localStorage.getItem('csui_logged_in');
    const authButton = document.getElementById('authButton');
    const userRole = localStorage.getItem('userRole');
    const basePath = getBasePath();

    if (isLogged === 'true') {
        if (authButton) {
            authButton.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';
            authButton.title = "Đăng xuất";
            authButton.href = '#';
            authButton.onclick = function (e) {
                e.preventDefault();
                localStorage.removeItem('csui_logged_in');
                localStorage.removeItem('userRole');
                localStorage.removeItem('userEmail');
                localStorage.removeItem('jwtToken');
                showToast('Bạn đã đăng xuất thành công!', 'success');
                setTimeout(() => {
                    if (window.location.pathname.includes('/Admin/')) {
                        window.location.href = `${basePath}/TrangChu.html`;
                    } else {
                        window.location.reload();
                    }
                }, 1000);
            };

            // Hiển thị nút truy cập nhanh trang Admin nếu là tài khoản Admin
            if (userRole === 'Admin') {
                let adminButton = document.getElementById('adminLinkButton');
                if (!adminButton) {
                    adminButton = document.createElement('a');
                    adminButton.id = 'adminLinkButton';
                    adminButton.className = 'action-icon';
                    adminButton.title = 'Trang quản trị (Admin)';
                    adminButton.href = `${basePath}/Admin/Admin.html`;
                    adminButton.style.marginRight = '12px';
                    adminButton.style.display = 'inline-flex';
                    adminButton.style.alignItems = 'center';
                    adminButton.style.color = '#e74c3c';
                    adminButton.innerHTML = '<i class="fa-solid fa-user-gear"></i>';
                    authButton.parentNode.insertBefore(adminButton, authButton);
                }
            }
        }
    }
}

// Hàm hỗ trợ lấy base path dựa trên độ sâu của trang hiện tại
function getBasePath() {
    const path = window.location.pathname;
    if (path.endsWith('TrangChu.html') || path.endsWith('SanPham.html') || path.endsWith('LichSuDonHang.html') || path.endsWith('/')) {
        return '.';
    }
    return '..';
}

// Hàm giải quyết đường dẫn ảnh giỏ hàng đồng bộ
function getCartItemImgPath(filename) {
    if (!filename) return '';
    if (filename.includes('/img/')) {
        const parts = filename.split('/img/');
        filename = parts[parts.length - 1];
    } else if (filename.includes('img/')) {
        const parts = filename.split('img/');
        filename = parts[parts.length - 1];
    }
    const basePath = getBasePath();
    return `${basePath}/img/${filename}`;
}

// ==========================================
// 2. RENDER MENU ĐỘNG TỪ MOCK DATA & TRANG CHÍNH SÁCH
// ==========================================
function loadMenus() {
    const catalogMenu = document.getElementById('catalogMenu');
    const collectionMenu = document.getElementById('collectionMenu');
    const basePath = getBasePath();

    if (catalogMenu && window.MOCK_CATEGORIES) {
        let html = '';
        window.MOCK_CATEGORIES.forEach(cat => {
            html += `<a href="${basePath}/SanPham.html?category=${cat.slug}">${cat.name.toUpperCase()}</a>`;
        });
        catalogMenu.innerHTML = html;
    }

    // Collection giữ nguyên logic cứng hoặc thêm vào Mock
    if (collectionMenu) {
        collectionMenu.innerHTML = `
            <a href="${basePath}/SanPham.html?category=tshirt">SUMMER 2024</a>
            <a href="${basePath}/SanPham.html?category=hoodie">WINTER 2023</a>
        `;
    }

    // Cập nhật INFORMATION menu dropdown trong header (hỗ trợ nhiều ngôn ngữ và không phân biệt chữ hoa thường)
    const infoDropdown = Array.from(document.querySelectorAll('.dropdown')).find(el => {
        const text = el.textContent.toUpperCase();
        return text.includes('INFORMATION') || text.includes('THÔNG TIN') || text.includes('VỀ CHÚNG TÔI');
    });
    if (infoDropdown) {
        const infoMenu = infoDropdown.querySelector('.dropdown-menu');
        if (infoMenu) {
            infoMenu.innerHTML = `
                <a href="${basePath}/ChinhSach/TuVanPhoiDo.html">Tư vấn Mix & Match</a>
                <a href="${basePath}/ChinhSach/ChinhSachBaoHanh.html">Chính sách Bảo hành</a>
                <a href="${basePath}/ChinhSach/ChinhSachDoiTra.html">Chính sách Đổi trả</a>
                <a href="${basePath}/CAREER/CAREER.html">CAREER</a>
                <a href="${basePath}/STORE/STORE.html">STORE</a>
                <a href="${basePath}/About_US/About_Us.html">About Us</a>
            `;
        }
    }

    // Cập nhật FOOTER ĐỘNG ĐỒNG BỘ TOÀN DIỆN theo hình ảnh sếp cung cấp
    renderFooter();
}

// Hàm render footer đồng bộ chuẩn xác theo hình ảnh sếp gửi
function renderFooter() {
    const footer = document.querySelector('footer.site-footer') || document.querySelector('footer');
    if (!footer) return;

    const basePath = getBasePath();

    footer.innerHTML = `
        <div class="container footer-grid">
            <div class="footer-col">
                <h3 class="footer-brand">C SỦI OFFICIAL</h3>
                <p>THƯƠNG HIỆU THỜI TRANG ĐỊNH HÌNH PHONG CÁCH CÁ NHÂN. NƠI MỌI GIỚI HẠN BỊ PHÁ VỠ.</p>
                <div class="social-links" style="margin-top: 15px; display: flex; gap: 15px;">
                    <a href="#" style="color: #aaa; font-size: 16px;"><i class="fa-brands fa-facebook-f"></i></a>
                    <a href="#" style="color: #aaa; font-size: 16px;"><i class="fa-brands fa-instagram"></i></a>
                    <a href="#" style="color: #aaa; font-size: 16px;"><i class="fa-brands fa-tiktok"></i></a>
                </div>
            </div>
            <div class="footer-col">
                <h3>VỀ CHÚNG TÔI</h3>
                <a href="${basePath}/About_US/About_Us.html">CÂU CHUYỆN THƯƠNG HIỆU</a>
                <a href="${basePath}/STORE/STORE.html">HỆ THỐNG CỬA HÀNG</a>
                <a href="${basePath}/CAREER/CAREER.html">TUYỂN DỤNG</a>
                <a href="${basePath}/STORE/STORE.html">LIÊN HỆ</a>
            </div>
            <div class="footer-col">
                <h3>HỖ TRỢ KHÁCH HÀNG</h3>
                <a href="${basePath}/ChinhSach/TuVanPhoiDo.html">TƯ VẤN MIX & MATCH</a>
                <a href="${basePath}/ChinhSach/ChinhSachBaoHanh.html">CHÍNH SÁCH BẢO HÀNH</a>
                <a href="${basePath}/ChinhSach/ChinhSachDoiTra.html">CHÍNH SÁCH ĐỔI TRẢ</a>
                <a href="#">CHÍNH SÁCH BẢO MẬT</a>
                <a href="#">CÂU HỎI THƯỜNG GẶP (FAQ)</a>
            </div>
            <div class="footer-col">
                <h3>THÔNG TIN LIÊN HỆ</h3>
                <p><i class="fa-solid fa-location-dot" style="margin-right: 8px;"></i> Đại học Lạc Hồng (LHU), Biên Hòa, Đồng Nai.</p>
                <p><i class="fa-solid fa-envelope" style="margin-right: 8px;"></i> CONTACT@CSUI.VN</p>
                <p><i class="fa-solid fa-phone" style="margin-right: 8px;"></i> 1900 1234</p>
            </div>
        </div>
        <div class="footer-bottom container" style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #333; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
            <p style="margin: 0; font-size: 10px; color: #666; text-transform: uppercase;">COPYRIGHT © 2026 TEAM C SỦI - LHU. ALL RIGHTS RESERVED.</p>
            <div class="payment-methods" style="display: flex; gap: 15px; font-size: 20px; color: #666;">
                <i class="fa-brands fa-cc-visa"></i>
                <i class="fa-brands fa-cc-mastercard"></i>
                <i class="fa-brands fa-cc-paypal"></i>
                <i class="fa-brands fa-cc-apple-pay"></i>
            </div>
        </div>
    `;
}

// Tự động tải tài nguyên của chatbot AI thời trang
function injectAIChatbotResources() {
    if (window.location.pathname.includes('/Admin/')) return;

    const basePath = getBasePath();

    // 1. Nhúng Stylesheet
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${basePath}/AiConsultant/AiConsultant.css`;
    document.head.appendChild(link);

    // 2. Nhúng Script logic
    const script = document.createElement('script');
    script.src = `${basePath}/AiConsultant/AiConsultant.js`;
    script.onload = () => {
        if (typeof initAIChatbot === 'function') {
            initAIChatbot(basePath);
        }
    };
    document.body.appendChild(script);
}

// ==========================================
// 3. QUẢN LÝ GIỎ HÀNG BẰNG LOCAL STORAGE
// ==========================================
function updateCartUI() {
    const cart = JSON.parse(localStorage.getItem('csui_cart')) || [];
    let totalQuantity = 0;
    cart.forEach(item => totalQuantity += item.quantity);

    // Update Floating Icon Count
    const cartCount = document.getElementById('globalCartCount');
    if (cartCount) {
        cartCount.innerText = totalQuantity;
    }

    // Update Text in Mobile Menu or explicit text links if they exist
    const cartNavLinks = document.querySelectorAll('.cart-text-link');
    cartNavLinks.forEach(a => a.textContent = `GIỎ HÀNG (${totalQuantity})`);
}

// ==========================================
// 4. THANH TÌM KIẾM
// ==========================================
function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    if (!searchInput || !searchBtn) return;

    const executeSearch = () => {
        const keyword = searchInput.value.trim();
        if (keyword) {
            const basePath = getBasePath();
            window.location.href = `${basePath}/SanPham.html?search=${encodeURIComponent(keyword)}`;
        }
    };

    searchBtn.addEventListener('click', executeSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') executeSearch();
    });
}

// ==========================================
// 5. HAMBURGER MENU (MOBILE)
// ==========================================
function setupHamburgerMenu() {
    const headerContainer = document.querySelector('.header-container');
    const mainNav = document.querySelector('.main-nav');
    const userActions = document.querySelector('.user-actions');

    if (headerContainer && mainNav && userActions && !document.querySelector('.hamburger-btn')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'mobile-menu-wrapper';

        headerContainer.insertBefore(wrapper, mainNav);
        wrapper.appendChild(mainNav);
        wrapper.appendChild(userActions);

        const hamburgerBtn = document.createElement('button');
        hamburgerBtn.className = 'hamburger-btn action-icon d-lg-none';
        hamburgerBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        
        // Đặt nút vào đúng layout góc phải
        headerContainer.appendChild(hamburgerBtn);

        hamburgerBtn.addEventListener('click', () => {
            wrapper.classList.toggle('menu-open');
            if (wrapper.classList.contains('menu-open')) {
                hamburgerBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            } else {
                hamburgerBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
            }
        });
    }
}

// ==========================================
// 6. QUẢN LÝ SẢN PHẨM YÊU THÍCH (WISHLIST)
// ==========================================
function toggleWishlist(productId, btn) {
    let wishlist = JSON.parse(localStorage.getItem('csui_wishlist')) || [];
    const index = wishlist.indexOf(productId);
    const icon = btn.querySelector('i');

    if (index > -1) {
        // Đã yêu thích, giờ bỏ yêu thích
        wishlist.splice(index, 1);
        localStorage.setItem('csui_wishlist', JSON.stringify(wishlist));
        if (icon) {
            icon.className = 'fa-regular fa-heart';
            icon.style.color = '';
        }
        showToast('Đã xóa khỏi danh sách yêu thích!', 'info');
    } else {
        // Chưa yêu thích, giờ thêm vào
        wishlist.push(productId);
        localStorage.setItem('csui_wishlist', JSON.stringify(wishlist));
        if (icon) {
            icon.className = 'fa-solid fa-heart';
            icon.style.color = '#ff4757';
        }
        showToast('Đã thêm vào danh sách yêu thích!', 'success');
    }
    
    // Cập nhật giao diện huy hiệu trên header
    updateWishlistUI();
}

function updateWishlistUI() {
    const wishlist = JSON.parse(localStorage.getItem('csui_wishlist')) || [];
    const count = wishlist.length;

    const wishlistBadge = document.getElementById('globalWishlistBadge');
    if (wishlistBadge) {
        wishlistBadge.innerText = count;
        wishlistBadge.style.display = count > 0 ? 'flex' : 'none';
    }

    const wishlistCountText = document.getElementById('wishlistCountText');
    if (wishlistCountText) {
        wishlistCountText.innerText = count;
    }
}

// ==========================================
// 7. THIẾT LẬP MENU CÁ NHÂN GỌN GÀNG (USER MENU DROPDOWN)
// ==========================================
function setupUserMenuDropdown() {
    const userActions = document.querySelector('.user-actions');
    if (!userActions) return;

    const basePath = getBasePath();
    const isLogged = localStorage.getItem('csui_logged_in') === 'true';
    const userRole = localStorage.getItem('userRole');

    // Lấy số lượng yêu thích
    const wishlist = JSON.parse(localStorage.getItem('csui_wishlist')) || [];
    const wishlistCount = wishlist.length;

    // Lấy theme hiện tại
    const savedTheme = localStorage.getItem('siteTheme');
    const isDark = savedTheme === 'dark';
    const themeIcon = isDark 
        ? '<i class="fa-solid fa-sun" style="color: #ff9900;"></i>' 
        : '<i class="fa-solid fa-moon"></i>';
    const themeText = isDark ? 'GIAO DIỆN SÁNG' : 'GIAO DIỆN TỐI';

    // Thiết lập đường dẫn cho Đăng nhập / Đăng xuất
    let authLink = `${basePath}/DangNhap/DangNhap.html`;
    let authText = 'ĐĂNG NHẬP';
    let authIcon = 'fa-regular fa-user';
    let adminLinkHtml = '';

    if (isLogged) {
        authLink = '#';
        authText = 'ĐĂNG XUẤT';
        authIcon = 'fa-solid fa-right-from-bracket';

        if (userRole === 'Admin') {
            adminLinkHtml = `
                <a href="${basePath}/Admin/Admin.html" class="dropdown-item admin-item" style="color: #e74c3c; font-weight: 900;">
                    <i class="fa-solid fa-user-gear"></i> Trang quản trị
                </a>
            `;
        }
    }

    // Xây dựng lại giao diện .user-actions cực kỳ gọn gàng chuẩn cao cấp
    userActions.innerHTML = `
        <!-- 1. Thanh tìm kiếm mượt -->
        <div class="search-container">
            <input type="text" class="search-input" placeholder="TÌM KIẾM SẢN PHẨM...">
            <button class="action-icon search-btn" title="Tìm kiếm"><i class="fa-solid fa-magnifying-glass"></i></button>
        </div>

        <!-- 2. Dropdown Tiện ích & Tài khoản (Gộp Đăng nhập, Yêu thích, Lịch sử, Theme) -->
        <div class="dropdown user-menu-dropdown">
            <button class="action-icon user-menu-btn" title="Cá nhân" id="userMenuBtn">
                <i class="fa-regular fa-user"></i>
                <span class="wishlist-count-badge" id="globalWishlistBadge" style="display: ${wishlistCount > 0 ? 'flex' : 'none'};">${wishlistCount}</span>
            </button>
            <div class="dropdown-menu user-dropdown-menu">
                ${adminLinkHtml}
                
                <a href="${authLink}" id="authMenuBtn" class="dropdown-item">
                    <i class="${authIcon}"></i> <span>${authText}</span>
                </a>
                
                <a href="${basePath}/YeuThich/YeuThich.html" class="dropdown-item" style="display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fa-regular fa-heart"></i> YÊU THÍCH</span>
                    <span class="badge-wishlist-count" id="wishlistCountText" style="background: #ff4757; color: white; padding: 2px 6px; border-radius: 10px; font-size: 10px; font-weight: bold;">${wishlistCount}</span>
                </a>
                
                <a href="${basePath}/LichSuDonHang.html" class="dropdown-item">
                    <i class="fa-solid fa-clipboard-list"></i> LỊCH SỬ ĐƠN HÀNG
                </a>
                
                <a href="#" id="themeToggleMenuBtn" class="dropdown-item" onclick="toggleTheme(); return false;">
                    ${themeIcon} <span id="themeToggleMenuText">${themeText}</span>
                </a>
            </div>
        </div>

        <!-- 3. Icon Giỏ Hàng Mới -->
        <a href="${basePath}/GioHang/GioHang.html" class="cart-icon-wrapper action-icon" title="Giỏ hàng">
            <i class="fa-solid fa-bag-shopping"></i>
            <span class="cart-count-badge cart-count" id="globalCartCount">0</span>
        </a>
    `;

    // Cài đặt lại thanh tìm kiếm vì cấu trúc HTML vừa được dựng mới
    setupSearch();

    // Toggle dropdown mượt mà
    const dropdown = userActions.querySelector('.user-menu-dropdown');
    const dropdownMenu = dropdown.querySelector('.user-dropdown-menu');
    const menuBtn = dropdown.querySelector('#userMenuBtn');

    // Mở khi di chuột vào (Desktop)
    dropdown.addEventListener('mouseenter', () => {
        dropdownMenu.style.display = 'flex';
    });
    dropdown.addEventListener('mouseleave', () => {
        dropdownMenu.style.display = 'none';
    });

    // Toggle khi click (Hỗ trợ tốt trên thiết bị cảm ứng / Mobile)
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isShown = dropdownMenu.style.display === 'flex';
        dropdownMenu.style.display = isShown ? 'none' : 'flex';
    });

    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', () => {
        if (dropdownMenu) dropdownMenu.style.display = 'none';
    });

    dropdownMenu.addEventListener('click', (e) => {
        e.stopPropagation(); // Ngăn đóng dropdown khi click vào bên trong các item
    });

    // Xử lý sự kiện click Đăng xuất
    const authBtn = userActions.querySelector('#authMenuBtn');
    if (isLogged && authBtn) {
        authBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('csui_logged_in');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('jwtToken');
            showToast('Bạn đã đăng xuất thành công!', 'success');
            setTimeout(() => {
                if (window.location.pathname.includes('/Admin/')) {
                    window.location.href = `${basePath}/TrangChu.html`;
                } else {
                    window.location.reload();
                }
            }, 1000);
        });
    }
}

// ==========================================
// KHỞI CHẠY ĐỒNG LOẠT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Đảm bảo mockData load trước, nếu không đợi chút
    setTimeout(() => {
        setupUserMenuDropdown();
        loadMenus();
        updateCartUI();
        updateWishlistUI();
        setupHamburgerMenu();    
        applyTheme();
        injectAIChatbotResources();
    }, 100);
});

// =========================================
// CHẾ ĐỘ DARK MODE
// =========================================
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');

    localStorage.setItem('siteTheme', isDark ? 'dark' : 'light');
    updateThemeIcon(isDark);
}

function applyTheme() {
    const savedTheme = localStorage.getItem('siteTheme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        updateThemeIcon(true);
    } else {
        updateThemeIcon(false);
    }
}

function updateThemeIcon(isDark) {
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
        themeBtn.innerHTML = isDark
            ? '<i class="fa-solid fa-sun" style="color: #ff9900;"></i>'
            : '<i class="fa-solid fa-moon"></i>';
    }
    const themeToggleMenuBtn = document.getElementById('themeToggleMenuBtn');
    if (themeToggleMenuBtn) {
        themeToggleMenuBtn.innerHTML = isDark
            ? '<i class="fa-solid fa-sun" style="color: #ff9900;"></i> <span id="themeToggleMenuText">GIAO DIỆN SÁNG</span>'
            : '<i class="fa-solid fa-moon"></i> <span id="themeToggleMenuText">GIAO DIỆN TỐI</span>';
    }
}

// =========================================
// ĐÃ XÓA HIỆU ỨNG CHUỘT SAKURA VÀ MAGNETIC BUTTON THEO YÊU CẦU
// =========================================

// ==========================================
// 8. INTERACTIVE QUICK VIEW MODAL
// ==========================================
let quickViewSelectedSize = '';

function openQuickViewModal(productId) {
    const db = window.MOCK_PRODUCTS || [];
    const product = db.find(p => p.id === productId);
    if (!product) return;

    // 1. Tạo container modal nếu chưa có trong DOM
    let modal = document.getElementById('quickViewModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'quickViewModal';
        modal.className = 'quickview-modal';
        document.body.appendChild(modal);
        
        // Đóng khi click ngoài vùng content
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeQuickViewModal();
            }
        });
    }

    // 2. Thiết lập kích thước mặc định được chọn
    quickViewSelectedSize = product.sizes ? product.sizes[0] : 'Freesize';

    // 3. Chuẩn bị ảnh thu nhỏ (Thumbnails)
    let thumbHtml = `<img src="${product.image}" class="quickview-thumb active" onclick="changeQuickViewImg(this)">`;
    if (product.hoverImage) {
        thumbHtml += `<img src="${product.hoverImage}" class="quickview-thumb" onclick="changeQuickViewImg(this)">`;
    }

    // 4. Chuẩn bị danh sách Size
    let sizeHtml = '';
    if (product.sizes && product.sizes.length > 0) {
        product.sizes.forEach((s, idx) => {
            const activeClass = idx === 0 ? 'active' : '';
            sizeHtml += `<button class="quickview-size-btn ${activeClass}" onclick="selectQuickViewSize(this, '${s}')">${s}</button>`;
        });
    }

    const oldPriceHtml = product.oldPrice ? `<span class="quickview-old-price">${product.oldPrice.toLocaleString('vi-VN')}đ</span>` : '';

    // 5. Dựng cấu trúc HTML bên trong
    modal.innerHTML = `
        <div class="quickview-content" data-aos="zoom-in" data-aos-duration="300">
            <button class="quickview-close" onclick="closeQuickViewModal()"><i class="fa-solid fa-xmark"></i></button>
            
            <div class="quickview-images-panel">
                <div class="quickview-thumbs">
                    ${thumbHtml}
                </div>
                <div class="quickview-main-img-wrapper">
                    <img src="${product.image}" id="quickViewMainImg" class="quickview-main-img">
                </div>
            </div>
            
            <div class="quickview-info-panel">
                <div>
                    <div class="quickview-category">DANH MỤC: ${product.categorySlug ? product.categorySlug.toUpperCase() : 'C SỦI STYLE'}</div>
                    <h2 class="quickview-title">${product.name}</h2>
                    
                    <div class="quickview-price-box">
                        <span class="quickview-price">${product.price.toLocaleString('vi-VN')}đ</span>
                        ${oldPriceHtml}
                    </div>
                    
                    <div class="quickview-option-title">CHỌN KÍCH THƯỚC:</div>
                    <div class="quickview-sizes">
                        ${sizeHtml}
                    </div>
                    
                    <div class="quickview-option-title">SỐ LƯỢNG:</div>
                    <div class="quickview-qty-box">
                        <button class="quickview-qty-btn" onclick="changeQuickViewQty(-1)">-</button>
                        <input type="text" id="quickViewQtyInput" class="quickview-qty-input" value="1" readonly>
                        <button class="quickview-qty-btn" onclick="changeQuickViewQty(1)">+</button>
                    </div>
                </div>
                
                <button class="quickview-add-btn" onclick="addQuickViewToCart(${product.id})">
                    THÊM VÀO GIỎ HÀNG
                </button>
            </div>
        </div>
    `;

    // 6. Hiển thị modal với hiệu ứng hoạt họa mượt
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Ngăn cuộn trang chính khi mở modal
}

function closeQuickViewModal() {
    const modal = document.getElementById('quickViewModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Cho phép cuộn lại
    }
}

// Xử lý đổi ảnh lớn trong Quickview Modal
window.changeQuickViewImg = function(element) {
    document.querySelectorAll('.quickview-thumb').forEach(thumb => thumb.classList.remove('active'));
    element.classList.add('active');
    document.getElementById('quickViewMainImg').src = element.src;
};

// Xử lý chọn Size trong Quickview Modal
window.selectQuickViewSize = function(element, size) {
    document.querySelectorAll('.quickview-size-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
    quickViewSelectedSize = size;
};

// Xử lý đổi Số lượng trong Quickview Modal
window.changeQuickViewQty = function(delta) {
    const input = document.getElementById('quickViewQtyInput');
    if (!input) return;
    let val = parseInt(input.value) + delta;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    input.value = val;
};

// Xử lý thêm vào giỏ hàng trực tiếp từ Quickview Modal
window.addQuickViewToCart = function(productId) {
    const db = window.MOCK_PRODUCTS || [];
    const product = db.find(p => p.id === productId);
    if (!product) return;

    const qtyInput = document.getElementById('quickViewQtyInput');
    const qty = qtyInput ? parseInt(qtyInput.value) : 1;

    let cart = JSON.parse(localStorage.getItem('csui_cart')) || [];
    const existingItemIndex = cart.findIndex(item => item.id === productId && item.size === quickViewSelectedSize);

    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: quickViewSelectedSize,
            quantity: qty
        });
    }

    localStorage.setItem('csui_cart', JSON.stringify(cart));
    updateCartUI();
    closeQuickViewModal();
    showToast(`Đã thêm ${qty} sản phẩm ${product.name} vào giỏ!`, 'success');
};