/**
 * DỮ LIỆU THÀNH VIÊN
 * Mảng chứa thông tin chi tiết của 5 thành viên trong nhóm.
 * Khi click vào thẻ, dữ liệu này sẽ được đổ vào Modal.
 */
const teamMembers = [
    {
        name: "Dương Nhật Anh",
        role: "Nhóm Trưởng / Fullstack Developer",
        id: "MSSV: 425000177",
        desc: `<b>1. Thiết kế & Trải nghiệm (UI/UX):</b><br>
- Giao diện Streetwear tối giản (B&W), tích hợp Dark Mode (LocalStorage) và Responsive.<br>
- Hiệu ứng Magnetic Buttons (toán học) và hệ thống Toast Message/Modal chuyên nghiệp.<br><br>
<b>2. Kiến trúc & Logic (Frontend):</b><br>
- Xây dựng hệ thống Component tái sử dụng (DRY) với Head_Footer.css và global.js.<br>
- Điều hướng sản phẩm động qua URLSearchParams; Giỏ hàng lưu trữ tại LocalStorage.<br><br>
<b>3. Hệ thống Máy chủ (Backend & Data):</b><br>
- Xây dựng và quản trị Cơ sở dữ liệu, viết các API xử lý logic nghiệp vụ phía server.<br>
- Xử lý Thanh toán & Lịch sử đơn hàng qua Google Sheets API và chuỗi dữ liệu JSON (CORS bypass).`,
        img: "../img/Anh.jpg"
    },
    {
        name: "Trần Quang Tuyến",
        role: "Frontend Developer",
        id: "MSSV: 525000486",
        desc: `<b>1. Phát triển Giao diện (UI Development):</b><br>
- Xây dựng cấu trúc Trang chủ và hệ thống danh mục sản phẩm đa dạng: T-shirt, Hoodie, Jacket, BST Summer & Winter.<br>
- Thiết kế bối cảnh giao diện (Background) và lập trình hiệu ứng chuột (Custom Cursor) tăng tính tương tác.<br><br>
<b>2. Hệ thống Chức năng & Logic:</b><br>
- Lập trình giao diện và xử lý logic luồng xác thực người dùng (Đăng nhập - Đăng ký).<br>
- Quản lý hiển thị danh sách sản phẩm, đảm bảo tính nhất quán và trải nghiệm mua sắm mượt mà trên website.`,
        // Giảng viên lưu ý: Cẩn thận tên file có dấu hay không dấu nhé (Tuyen.jpg hay Tuyến.jpg)
        img: "../img/Tuyến.jpg"
    },
    {
        name: "Cao Văn Hột Xoàn",
        role: "UI Designer / Document Control",
        id: "MSSV: 525000462",
        desc: `<b>1. Thiết kế & Tinh chỉnh Giao diện:</b><br>
- Tham gia hỗ trợ thiết kế và hoàn thiện các thành phần giao diện (UI) trên website, đảm bảo tính đồng bộ về mặt thẩm mỹ.<br><br>
<b>2. Quản lý Tài liệu (Document Control):</b><br>
- Chịu trách nhiệm tổng hợp, biên soạn và chỉnh sửa "Nhật ký đồng hành cùng AI" cho toàn bộ quá trình phát triển dự án.<br>
- Đảm bảo hồ sơ đồ án được ghi chép đầy đủ, logic và thể hiện rõ quá trình làm việc nhóm.`,
        img: "../img/Xoàn.jpg"
    },
    {
        name: "Phạm Tiến Doanh",
        role: "Frontend Developer / UI/UX",
        id: "MSSV: 525000463",
        desc: `<b>1. Tối ưu Trải nghiệm & Giao diện:</b><br>
- Xây dựng và hoàn thiện cấu trúc cụm trang Information, bao gồm trang Career và Store.<br>
- Triển khai kỹ thuật Responsive Design, đảm bảo website hiển thị tương thích trên các kích thước màn hình khác nhau.<br><br>
<b>2. Cải thiện & Sửa lỗi (Maintenance):</b><br>
- Xử lý các vấn đề hiển thị (fix bug banner), cập nhật cấu trúc thông tin phần Footer trang chủ để tối ưu luồng điều hướng của người dùng.`,
        img: "../img/Doanh.jpg"
    },
    {
        name: "Lê Nhật Sáng",
        role: "Content Creator / Support",
        id: "MSSV: 425000117",
        desc: `<b>1. Quản trị Nội dung (Content Management):</b><br>
- Chịu trách nhiệm biên tập và tối ưu nội dung cho trang About Us, xây dựng hình ảnh chuyên nghiệp cho đội ngũ phát triển.<br><br>
<b>2. Hỗ trợ Kỹ thuật & Tối ưu (Technical Support):</b><br>
- Tham gia đóng góp ý tưởng và tinh chỉnh các thành phần giao diện phụ như Footer và hệ thống nút tương tác nhanh (Zalo, Giỏ hàng).<br>
- Phối hợp kiểm tra tính nhất quán của giao diện và hỗ trợ đồng bộ hóa dữ liệu thông tin trên toàn website.`,
        img: "../img/Sáng.jpg"
    }
];

/**
 * HÀM MỞ MODAL
 * @param {number} index - Vị trí của thành viên trong mảng teamMembers (0 đến 4)
 */
function openModal(index) {
    // Lấy phần tử modal từ HTML
    const modal = document.getElementById('memberModal');
    // Lấy dữ liệu thành viên dựa vào index được truyền vào
    const member = teamMembers[index];

    // Cập nhật các thông tin vào trong modal
    document.getElementById('modalImg').src = member.img;
    document.getElementById('modalName').textContent = member.name;
    document.getElementById('modalRole').textContent = member.role;
    document.getElementById('modalId').textContent = member.id;

    // ĐIỂM SỬA CHỮA QUAN TRỌNG: Dùng innerHTML để các thẻ <br>, <b> hoạt động
    document.getElementById('modalDesc').innerHTML = member.desc;

    // Thêm class 'active' để hiển thị modal
    modal.classList.add('active');
}

/**
 * HÀM ĐÓNG MODAL
 */
function closeModal() {
    const modal = document.getElementById('memberModal');
    // Xóa class 'active' để ẩn modal đi
    modal.classList.remove('active');
}

/**
 * SỰ KIỆN CLICK RA NGOÀI MODAL ĐỂ ĐÓNG
 * Lắng nghe sự kiện click trên toàn bộ cửa sổ.
 */
window.onclick = function (event) {
    const modal = document.getElementById('memberModal');
    // Nếu người dùng click vào phần nền đen (overlay) thì đóng modal.
    if (event.target === modal) {
        closeModal();
    }
}

/**
 * HÀM MỞ/ĐÓNG MENU MOBILE
 */
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    // Mở ngoặc nhọn, thực thi lệnh, rồi đóng ngoặc nhọn
    if (menu) {
        menu.classList.toggle('menu-open');
    }
}
