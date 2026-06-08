/* ==========================================================
   FASHION AI CONSULTANT (C SỦI FASHIONIST AI) - JAVASCRIPT
   ========================================================== */

function initAIChatbot(basePath) {
    // 1. TẠO HTML CỦA CHATBOT VÀO BODY
    const chatContainer = document.createElement('div');
    chatContainer.id = 'ai-chatbot-wrapper';
    chatContainer.innerHTML = `
        <!-- Floating Chat Bubble Button -->
        <div class="ai-chat-bubble" id="aiChatBubble" title="Tư vấn thời trang AI">
            <i class="fa-solid fa-robot"></i>
            <span class="ai-notification-badge">1</span>
        </div>

        <!-- Chat Portal Box -->
        <div class="ai-chat-portal" id="aiChatPortal">
            <!-- Header -->
            <div class="ai-chat-header">
                <div class="ai-header-profile">
                    <div class="ai-avatar-wrapper">
                        <div class="ai-avatar">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                        </div>
                        <span class="ai-status-dot"></span>
                    </div>
                    <div class="ai-profile-info">
                        <div class="ai-profile-name">C SỦI FASHION AI</div>
                        <div class="ai-profile-title">Trợ Lý Phối Đồ Đường Phố</div>
                    </div>
                </div>
                <button class="ai-close-btn" id="aiCloseBtn">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <!-- Messages Box -->
            <div class="ai-chat-body" id="aiChatBody">
                <!-- Tin nhắn chào mừng -->
                <div class="ai-msg">
                    <div class="ai-msg-avatar">
                        <i class="fa-solid fa-robot"></i>
                    </div>
                    <div class="ai-msg-text-box">
                        Chào sếp! Em là <b>C Sủi Fashionist AI</b> đây. 😎 
                        <br><br>
                        Em có thể tư vấn sếp cách phối đồ cực chất, tìm nhanh các mẫu T-Shirt, Hoodie hot nhất, hoặc giải đáp chính sách bảo hành, đổi trả cực tốc. 
                        Sếp cần em giúp gì nào?
                    </div>
                </div>
            </div>

            <!-- Quick Suggestions Chips -->
            <div class="ai-suggested-actions" id="aiSuggestedActions">
                <span class="ai-action-chip" data-query="Tư vấn phối đồ streetwear">🔥 Phối đồ Streetwear</span>
                <span class="ai-action-chip" data-query="Áo thun mới nhất">👕 Áo thun mới nhất</span>
                <span class="ai-action-chip" data-query="Chính sách đổi trả">🔄 Chính sách đổi trả</span>
                <span class="ai-action-chip" data-query="Chính sách bảo hành">🛡️ Chính sách bảo hành</span>
                <span class="ai-action-chip" data-query="Áo Hoodie chất chơi">🧥 Áo Hoodie ấm áp</span>
            </div>

            <!-- Input Bar -->
            <form class="ai-chat-input-bar" id="aiChatForm">
                <div class="ai-input-wrapper">
                    <input type="text" class="ai-input" id="aiChatInput" placeholder="Nhập câu hỏi..." autocomplete="off">
                </div>
                <button type="submit" class="ai-send-btn">
                    <i class="fa-solid fa-paper-plane"></i>
                </button>
            </form>
        </div>
    `;

    document.body.appendChild(chatContainer);

    // 2. CÁC PHẦN TỬ DOM
    const aiChatBubble = document.getElementById('aiChatBubble');
    const aiChatPortal = document.getElementById('aiChatPortal');
    const aiCloseBtn = document.getElementById('aiCloseBtn');
    const aiChatBody = document.getElementById('aiChatBody');
    const aiChatForm = document.getElementById('aiChatForm');
    const aiChatInput = document.getElementById('aiChatInput');
    const aiSuggestedActions = document.getElementById('aiSuggestedActions');

    // 3. XỬ LÝ SỰ KIỆN ĐÓNG / MỞ PANEL CHAT
    aiChatBubble.addEventListener('click', () => {
        aiChatPortal.classList.toggle('active');
        // Ẩn badge thông báo khi sếp đã mở chat
        const badge = aiChatBubble.querySelector('.ai-notification-badge');
        if (badge) badge.style.display = 'none';
        
        // Tự động cuộn xuống dưới cùng
        setTimeout(() => {
            aiChatBody.scrollTop = aiChatBody.scrollHeight;
        }, 100);
    });

    aiCloseBtn.addEventListener('click', () => {
        aiChatPortal.classList.remove('active');
    });

    // Click ra ngoài để đóng chat
    document.addEventListener('click', (e) => {
        if (!aiChatPortal.contains(e.target) && !aiChatBubble.contains(e.target)) {
            aiChatPortal.classList.remove('active');
        }
    });

    // 4. LOGIC GỢI Ý CHIPS (QUICK ACTION CLICK)
    aiSuggestedActions.addEventListener('click', (e) => {
        const chip = e.target.closest('.ai-action-chip');
        if (!chip) return;
        const query = chip.dataset.query;
        handleUserMessage(query);
    });

    // 5. GỬI TIN NHẮN TỪ FORM INPUT
    aiChatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = aiChatInput.value.trim();
        if (!text) return;
        handleUserMessage(text);
        aiChatInput.value = '';
    });

    // 6. XỬ LÝ LUỒNG TIN NHẮN CỦA USER
    function handleUserMessage(message) {
        // Render tin nhắn của User
        appendMessage(message, 'user');
        
        // Show hiệu ứng gõ chữ (Typing Indicator)
        const typingId = showTypingIndicator();

        // Xử lý phản hồi thông minh sau 1 giây
        setTimeout(() => {
            removeTypingIndicator(typingId);
            const responseData = generateAIResponse(message);
            appendMessage(responseData.text, 'ai', responseData.products);
        }, 1200);
    }

    // 7. THÊM BONG BÓNG TIN NHẮN VÀO KHUNG CHAT
    function appendMessage(text, sender, products = []) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-msg ${sender === 'user' ? 'ai-msg-user' : ''}`;
        
        const avatarHtml = sender === 'user' 
            ? `<div class="ai-msg-avatar"><i class="fa-solid fa-user"></i></div>`
            : `<div class="ai-msg-avatar"><i class="fa-solid fa-robot"></i></div>`;
            
        let contentHtml = `
            <div class="ai-msg-text-box">
                ${text}
        `;

        // Nếu có sản phẩm gợi ý đi kèm, hiển thị dưới dạng thẻ sản phẩm siêu đẹp
        if (products && products.length > 0) {
            contentHtml += `<div class="ai-recommendation-container">`;
            products.forEach(p => {
                // Đảm bảo đường dẫn ảnh chính xác
                const imgPath = p.image;
                contentHtml += `
                    <a href="${basePath}/ChiTiet/ChiTiet.html?id=${p.id}" class="ai-product-card">
                        <img src="${imgPath}" alt="${p.name}" class="ai-prod-img" onerror="this.src='https://via.placeholder.com/90x110'">
                        <div class="ai-prod-details">
                            <div>
                                <div class="ai-prod-name">${p.name}</div>
                                <div class="ai-prod-desc">${p.description}</div>
                            </div>
                            <div class="ai-prod-bottom">
                                <span class="ai-prod-price">${p.price.toLocaleString('vi-VN')}đ</span>
                                <span class="ai-view-btn">XEM NGAY <i class="fa-solid fa-chevron-right"></i></span>
                            </div>
                        </div>
                    </a>
                `;
            });
            contentHtml += `</div>`;
        }

        contentHtml += `</div>`;
        
        if (sender === 'user') {
            msgDiv.innerHTML = contentHtml + avatarHtml;
        } else {
            msgDiv.innerHTML = avatarHtml + contentHtml;
        }
        
        aiChatBody.appendChild(msgDiv);
        aiChatBody.scrollTop = aiChatBody.scrollHeight;
    }

    // 8. TẠO & XÓA HIỆU ỨNG ĐANG GÕ CHỮ (TYPING INDICATOR)
    function showTypingIndicator() {
        const id = 'typing_' + Date.now();
        const typingDiv = document.createElement('div');
        typingDiv.id = id;
        typingDiv.className = 'ai-msg';
        typingDiv.innerHTML = `
            <div class="ai-msg-avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="ai-msg-text-box">
                <div class="ai-typing-indicator">
                    <span class="ai-typing-dot"></span>
                    <span class="ai-typing-dot"></span>
                    <span class="ai-typing-dot"></span>
                </div>
            </div>
        `;
        aiChatBody.appendChild(typingDiv);
        aiChatBody.scrollTop = aiChatBody.scrollHeight;
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    // 9. BỘ NÃO XỬ LÝ TỪ KHÓA AI THÔNG MINH (KNOWLEDGE & KEYWORD MATCHING ENGINE)
    function generateAIResponse(input) {
        const q = input.toLowerCase();
        let response = { text: '', products: [] };

        // Lấy danh sách sản phẩm thực tế từ mockData
        const productsList = typeof mappedProducts !== 'undefined' ? mappedProducts : [];

        // Hỗ trợ tìm kiếm từ khóa sản phẩm và gợi ý tương ứng
        if (q.includes('áo thun') || q.includes('tshirt') || q.includes('tee')) {
            const tees = productsList.filter(p => p.categorySlug === 'tshirt').slice(0, 2);
            response.text = `C Sủi có bộ sưu tập áo thun cực kỳ chất chơi sếp ơi! Chất cotton 100% dày dặn cực mát mẻ luôn. Dưới đây là 2 mẫu T-Shirt hot nhất sếp nên có trong tủ đồ này:`;
            response.products = tees;
        } 
        else if (q.includes('hoodie') || q.includes('áo nỉ')) {
            const hoodies = productsList.filter(p => p.categorySlug === 'hoodie').slice(0, 2);
            response.text = `Trời lạnh lạnh làm một bé Hoodie oversize thì hết nước chấm luôn sếp! Dưới đây là bộ đôi Signature Hoodie dày dặn, cực ấm áp của nhà C Sủi sếp tham khảo nhé:`;
            response.products = hoodies;
        }
        else if (q.includes('jacket') || q.includes('bomber') || q.includes('áo khoác') || q.includes('varsity')) {
            const jackets = productsList.filter(p => p.categorySlug === 'jacket').slice(0, 2);
            response.text = `Bomber hay Varsity Jacket là món đồ quốc dân giúp nâng cấp outfit lên cấp độ "cool ngầu" cực đỉnh luôn sếp! Xem ngay bộ đôi Jacket chất lừ của C Sủi sếp nhé:`;
            response.products = jackets;
        }
        else if (q.includes('quần') || q.includes('pants') || q.includes('jean') || q.includes('baggy')) {
            const pants = productsList.filter(p => p.categorySlug === 'pants').slice(0, 2);
            response.text = `Muốn hack dáng, mặc thoải mái thì sếp phải tậu ngay mẫu Quần Baggy Jeans Waru của bên em rồi! Phối với tee hay hoodie đều bao ngầu sếp ơi:`;
            response.products = pants;
        }
        // Chính sách bảo hành
        else if (q.includes('bảo hành') || q.includes('sua chua') || q.includes('hỏng') || q.includes('rách')) {
            response.text = `🛡️ <b>Chính sách bảo hành sếp yên tâm nha:</b><br><br>
            - Bảo hành <b>trọn đời</b> đối với các lỗi nút bấm, khóa kéo, đường chỉ may.<br>
            - Hỗ trợ đổi mới hoặc sửa chữa miễn phí nếu phát sinh lỗi của nhà sản xuất.<br><br>
            Sếp có thể xem chi tiết trực tiếp tại <a href="${basePath}/ChinhSach/ChinhSachBaoHanh.html" style="color: #ff9900; font-weight: 700; text-decoration: underline;">Trang Chính Sách Bảo Hành</a> nè!`;
        }
        // Chính sách đổi trả
        else if (q.includes('đổi trả') || q.includes('tra hang') || q.includes('hoàn tiền') || q.includes('chật') || q.includes('rộng')) {
            response.text = `🔄 <b>Quy trình đổi trả cực kỳ dễ dàng sếp nha:</b><br><br>
            - Đổi trả thoải mái trong vòng <b>7 ngày</b> kể từ khi nhận sản phẩm.<br>
            - Chỉ yêu cầu sản phẩm chưa qua sử dụng, chưa giặt và còn nguyên mác treo tag đính kèm.<br><br>
            Để xem chi tiết hơn về cách gửi hàng đổi trả, sếp xem tại <a href="${basePath}/ChinhSach/ChinhSachDoiTra.html" style="color: #ff9900; font-weight: 700; text-decoration: underline;">Trang Chính Sách Đổi Trả</a> nhé!`;
        }
        // Tư vấn phối đồ
        else if (q.includes('phối đồ') || q.includes('mặc đẹp') || q.includes('style') || q.includes('tư vấn') || q.includes('mix')) {
            const streetwearSet = productsList.filter(p => [103, 301, 401].includes(p.id));
            response.text = `🔥 <b>Gợi ý Phối Đồ Streetwear chất như nước cất từ C Sủi Stylist:</b><br><br>
            - <b>Bộ Outfit Chất Chơi:</b> Áo phông <b>Oversize Graffiti Tee</b> kết hợp cùng quần jean rộng <b>Waru Baggy Jeans</b> và khoác thêm chiếc <b>Premium Bomber Jacket</b> bên ngoài. Đảm bảo sếp đi chơi hay đi phố ai cũng phải ngước nhìn!<br><br>
            Em có chuẩn bị hẳn một trang cẩm nang tương tác xịn sò, sếp có thể xem toàn bộ các phối đồ cực phẩm tại đây nè: <a href="${basePath}/ChinhSach/TuVanPhoiDo.html" style="color: #ff9900; font-weight: 700; text-decoration: underline;">Cẩm Nang Tương Tác Mix & Match</a>`;
            response.products = streetwearSet;
        }
        // Câu hỏi thông thường
        else if (q.includes('chào') || q.includes('hello') || q.includes('hi') || q.includes('helo')) {
            response.text = `Chào sếp yêu quý! Chúc sếp một ngày tốt lành nhé. Hôm nay sếp muốn nâng cấp tủ đồ phong cách thời trang của mình lên tầm cao mới chứ? Cần tìm mẫu nào cứ bảo em nhen!`;
        }
        else if (q.includes('cảm ơn') || q.includes('thanks') || q.includes('ok')) {
            response.text = `Dạ không có chi sếp ơi! Phục vụ sếp là niềm hạnh phúc to lớn nhất của C Sủi AI. Cần phối đồ chất chơi cứ ới em nha! Chúc sếp sắm được đồ ưng ý! 🥰`;
        }
        // Dự phòng mặc định
        else {
            // Lấy ngẫu nhiên 2 sản phẩm gợi ý
            const randomProducts = productsList.slice(0, 2);
            response.text = `Dạ, câu này em chưa hiểu rõ ý sếp lắm. Sếp có thể hỏi em các câu như "Tư vấn phối đồ", "Tìm áo thun đen", "Chính sách đổi trả sản phẩm" được không ạ? 
            <br><br>
            Hoặc sếp xem qua 2 mẫu sản phẩm cực kỳ đỉnh chóp đang cháy hàng này của bên em nhé:`;
            response.products = randomProducts;
        }

        return response;
    }
}
