// =============================================
// API SERVICE LAYER - C SỦI OFFICIAL
// Kết nối Frontend với Backend Express.js
// =============================================

const API_BASE = 'http://localhost:5000';

// =============================================
// 1. QUẢN LÝ JWT TOKEN
// =============================================
function getToken() {
    return localStorage.getItem('jwtToken');
}

function setToken(token) {
    localStorage.setItem('jwtToken', token);
}

function removeToken() {
    localStorage.removeItem('jwtToken');
}

function isLoggedIn() {
    const token = getToken();
    return token && token !== 'fake-token-google-sheet' && token.length > 20;
}

// =============================================
// 2. FETCH WRAPPER (Tự động gắn JWT)
// =============================================
async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = getToken();

    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    if (token && token !== 'fake-token-google-sheet') {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        const data = await response.json();

        // Nếu token hết hạn → tự động logout
        if (response.status === 401 && data.message && data.message.includes('hết hạn')) {
            removeToken();
            localStorage.removeItem('csui_logged_in');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userName');
            localStorage.removeItem('userId');
            if (typeof showToast === 'function') {
                showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'error');
            }
        }

        return { ok: response.ok, status: response.status, data };
    } catch (err) {
        console.warn(`⚠️ API không khả dụng (${endpoint}):`, err.message);
        return { ok: false, status: 0, data: null, error: err.message };
    }
}

// =============================================
// 3. AUTH API - Đăng nhập / Đăng ký
// =============================================
const AuthAPI = {
    /**
     * Đăng nhập
     * @param {string} email
     * @param {string} password
     * @returns {Promise<{ok, data}>}
     */
    async login(email, password) {
        const result = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        if (result.ok && result.data && result.data.success) {
            const { token, user } = result.data;
            setToken(token);
            localStorage.setItem('csui_logged_in', 'true');
            localStorage.setItem('userId', user.id);
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userRole', user.role === 'admin' ? 'Admin' : 'Customer');
        }

        return result;
    },

    /**
     * Đăng ký tài khoản mới
     */
    async register(name, email, password, phone) {
        const result = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, phone }),
        });

        if (result.ok && result.data && result.data.success) {
            const { token, user } = result.data;
            setToken(token);
            localStorage.setItem('csui_logged_in', 'true');
            localStorage.setItem('userId', user.id);
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userRole', user.role === 'admin' ? 'Admin' : 'Customer');
        }

        return result;
    },

    /**
     * Lấy thông tin user hiện tại (kiểm tra token hợp lệ)
     */
    async getMe() {
        return await apiFetch('/api/auth/me');
    },

    /**
     * Đăng xuất (chỉ xóa local, không cần gọi server)
     */
    logout() {
        removeToken();
        localStorage.removeItem('csui_logged_in');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
    },
};

// =============================================
// 4. PRODUCT API - Sản phẩm
// =============================================
const ProductAPI = {
    /**
     * Lấy danh sách sản phẩm có filter, sort, pagination
     * @param {Object} params - { category, page, limit, sort, search, badge }
     */
    async getAll(params = {}) {
        const query = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                query.append(key, value);
            }
        });
        const queryStr = query.toString();
        const endpoint = `/api/products${queryStr ? '?' + queryStr : ''}`;
        return await apiFetch(endpoint);
    },

    /**
     * Lấy chi tiết 1 sản phẩm theo ID
     */
    async getById(id) {
        return await apiFetch(`/api/products/${id}`);
    },
};

// =============================================
// 5. CART API - Giỏ hàng (Server-side)
// =============================================
const CartAPI = {
    /**
     * Lấy giỏ hàng hiện tại
     */
    async get() {
        return await apiFetch('/api/cart');
    },

    /**
     * Thêm sản phẩm vào giỏ
     * @param {number} product_id
     * @param {string} size
     * @param {number} quantity
     */
    async add(product_id, size = 'Freesize', quantity = 1) {
        return await apiFetch('/api/cart', {
            method: 'POST',
            body: JSON.stringify({ product_id, size, quantity }),
        });
    },

    /**
     * Cập nhật số lượng
     * @param {number} cartItemId - ID của dòng trong bảng Cart
     * @param {number} quantity
     */
    async update(cartItemId, quantity) {
        return await apiFetch(`/api/cart/${cartItemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity }),
        });
    },

    /**
     * Xóa 1 sản phẩm khỏi giỏ
     */
    async remove(cartItemId) {
        return await apiFetch(`/api/cart/${cartItemId}`, {
            method: 'DELETE',
        });
    },

    /**
     * Xóa toàn bộ giỏ hàng
     */
    async clear() {
        return await apiFetch('/api/cart', {
            method: 'DELETE',
        });
    },
};

// =============================================
// 6. WISHLIST API - Danh sách yêu thích
// =============================================
const WishlistAPI = {
    /**
     * Lấy danh sách yêu thích
     */
    async get() {
        return await apiFetch('/api/wishlist');
    },

    /**
     * Toggle yêu thích (thêm/xóa tự động)
     * @param {number} product_id
     * @returns {Promise<{ok, data: {liked: boolean}}>}
     */
    async toggle(product_id) {
        return await apiFetch('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ product_id }),
        });
    },

    /**
     * Xóa khỏi yêu thích
     */
    async remove(product_id) {
        return await apiFetch(`/api/wishlist/${product_id}`, {
            method: 'DELETE',
        });
    },
};

// =============================================
// 7. ORDER API - Đơn hàng
// =============================================
const OrderAPI = {
    /**
     * Lấy lịch sử đơn hàng của user
     */
    async getAll() {
        return await apiFetch('/api/orders');
    },

    /**
     * Lấy chi tiết 1 đơn hàng
     */
    async getById(id) {
        return await apiFetch(`/api/orders/${id}`);
    },

    /**
     * Tạo đơn hàng mới
     * @param {Array} items - [{ product_id, size, quantity }]
     * @param {string} shipping_address
     * @param {string} payment_method - 'COD' | 'banking' | 'momo'
     * @param {string} note
     */
    async create(items, shipping_address, payment_method = 'COD', note = '') {
        return await apiFetch('/api/orders', {
            method: 'POST',
            body: JSON.stringify({ items, shipping_address, payment_method, note }),
        });
    },
};

// =============================================
// 8. HELPER: Chuyển đổi dữ liệu API → format frontend
// =============================================

/**
 * Map sản phẩm từ API response sang format mà frontend đang dùng
 * (tương thích với MOCK_PRODUCTS)
 */
function mapApiProduct(apiProduct) {
    const basePath = getApiImgBasePath();
    return {
        id: apiProduct.id,
        name: apiProduct.name,
        price: apiProduct.price,
        oldPrice: apiProduct.old_price || null,
        categoryId: apiProduct.category_id,
        categorySlug: apiProduct.category_slug || '',
        categoryName: apiProduct.category_name || '',
        image: apiProduct.image ? `${basePath}/img/${apiProduct.image}` : '',
        hoverImage: apiProduct.hover_image ? `${basePath}/img/${apiProduct.hover_image}` : null,
        badges: apiProduct.badges || [],
        description: apiProduct.description || '',
        sizes: apiProduct.sizes || ['Freesize'],
        isAvailable: apiProduct.is_available,
    };
}

/**
 * Map mảng sản phẩm API
 */
function mapApiProducts(apiProducts) {
    return apiProducts.map(mapApiProduct);
}

/**
 * Xác định đường dẫn base cho ảnh dựa trên trang hiện tại
 */
function getApiImgBasePath() {
    const path = window.location.pathname;
    if (path.endsWith('TrangChu.html') || path.endsWith('SanPham.html') || path.endsWith('LichSuDonHang.html') || path.endsWith('/')) {
        return '.';
    }
    return '..';
}

// =============================================
// 9. SYNC HELPER: Đồng bộ localStorage ↔ Server
// =============================================

/**
 * Sau khi đăng nhập, đồng bộ giỏ hàng localStorage lên server
 */
async function syncLocalCartToServer() {
    if (!isLoggedIn()) return;

    const localCart = JSON.parse(localStorage.getItem('csui_cart')) || [];
    if (localCart.length === 0) return;

    console.log('🔄 Đang đồng bộ giỏ hàng lên server...');

    for (const item of localCart) {
        await CartAPI.add(item.id, item.size || 'Freesize', item.quantity);
    }

    // Xóa giỏ local sau khi đã đồng bộ lên server
    localStorage.removeItem('csui_cart');
    console.log('✅ Đồng bộ giỏ hàng hoàn tất!');
}

/**
 * Sau khi đăng nhập, đồng bộ wishlist localStorage lên server
 */
async function syncLocalWishlistToServer() {
    if (!isLoggedIn()) return;

    const localWishlist = JSON.parse(localStorage.getItem('csui_wishlist')) || [];
    if (localWishlist.length === 0) return;

    console.log('🔄 Đang đồng bộ yêu thích lên server...');

    for (const productId of localWishlist) {
        // Dùng POST thay vì toggle để chỉ thêm, không xóa
        await apiFetch('/api/wishlist', {
            method: 'POST',
            body: JSON.stringify({ product_id: productId }),
        });
    }

    // Xóa wishlist local sau khi đã đồng bộ
    localStorage.removeItem('csui_wishlist');
    console.log('✅ Đồng bộ yêu thích hoàn tất!');
}

/**
 * Chạy tất cả sync sau đăng nhập
 */
async function syncAfterLogin() {
    await Promise.all([
        syncLocalCartToServer(),
        syncLocalWishlistToServer(),
    ]);
}

// Export cho window (vì không dùng module bundler)
window.API_BASE = API_BASE;
window.isLoggedIn = isLoggedIn;
window.apiFetch = apiFetch;
window.AuthAPI = AuthAPI;
window.ProductAPI = ProductAPI;
window.CartAPI = CartAPI;
window.WishlistAPI = WishlistAPI;
window.OrderAPI = OrderAPI;
window.mapApiProduct = mapApiProduct;
window.mapApiProducts = mapApiProducts;
window.syncAfterLogin = syncAfterLogin;
