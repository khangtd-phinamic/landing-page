document.addEventListener('DOMContentLoaded', () => {
    // 1. Lọc tham số URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    // env = dev / prod (mặc định là prod)
    const env = urlParams.get('env') || 'prod';

    // =======================================================
    // [QUAN TRỌNG] CẤU HÌNH THÔNG TIN ỨNG DỤNG CỦA BẠN TẠI ĐÂY
    // =======================================================
    // Tên scheme đã đăng ký trong App (expo > scheme của app.json)
    // Ví dụ: mycoolapp, curadenapp, ...
    const APP_SCHEME = "expotemplate";

    // Tên router xử lý màn hình Đặt Lại Mật Khẩu
    const APP_PATH = "reset-password";

    // Link Store dùng để tải nếu không có App
    const APPLE_STORE_URL = "https://apps.apple.com/app/your-app-id";
    const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.yourcompany.app";

    // EXPO_GO_URL có thể thay đổi tùy thuộc bạn đang dùng Local LAN hay Tunnel
    // Điền IP tĩnh máy của bạn bên dưới (vd: exp://192.168.1.5:8081).
    const EXPO_GO_URL = `exp://t3ahwgc-anonymous-8081.exp.direct/--/${APP_PATH}?token=${token}`;

    // Link tải ứng dụng Expo Go trên hai kho ứng dụng
    const EXPO_GO_APPLE_STORE = "https://apps.apple.com/app/expo-go/id982107779";
    const EXPO_GO_GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=host.exp.exponent";
    // =======================================================

    const deepLinkUrl = `${APP_SCHEME}://${APP_PATH}?token=${token}`;

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isAndroid = /Android/.test(navigator.userAgent);

    const titleEl = document.getElementById("status-title");
    const messageEl = document.getElementById("status-message");
    const fallbackBtn = document.getElementById("fallback-btn");
    const spinnerContainer = document.getElementById("spinner-container");
    const fallbackActionContainer = document.getElementById("fallback-action");

    // Nếu không có token -> Báo lỗi
    if (!token) {
        titleEl.innerText = "Liên kết không hợp lệ";
        messageEl.innerText = "Tham số xác thực không tồn tại. Vui lòng kiểm tra email và nhấp lại vào liên kết đặt lại mật khẩu của bạn.";
        spinnerContainer.style.display = 'none';
        fallbackActionContainer.style.display = 'none';
        return;
    }

    // A. Môi trường Development (Mở bằng Expo Go)
    if (env === 'dev') {
        let expoStoreUrl = '';
        if (isIOS) expoStoreUrl = EXPO_GO_APPLE_STORE;
        else if (isAndroid) expoStoreUrl = EXPO_GO_GOOGLE_PLAY;

        if (!expoStoreUrl) {
            titleEl.innerText = "Thiết bị không hỗ trợ cho Expo Go";
            messageEl.innerText = "Vui lòng mở liên kết này trên một thiết bị di động (iOS hoặc Android) để tiếp tục phát triển với Expo.";
            spinnerContainer.style.display = 'none';
            fallbackActionContainer.style.display = 'none';
            return;
        }

        titleEl.innerText = "Môi trường Dev (Expo Go)";
        messageEl.innerText = "Đang kết nối tới ứng dụng Expo Go trên thiết bị của bạn đi kèm Token.";

        fallbackBtn.href = expoStoreUrl;
        fallbackBtn.innerText = "Tải Ứng dụng Expo Go";

        // Thử ngay lập tức mở Expo Go
        window.location.href = EXPO_GO_URL;

        // Nếu máy không có Expo Go, hẹn giờ 2.5s sẽ chuyển qua Store để tải Expo Go
        const timeoutId = setTimeout(() => {
            if (!document.hidden) {
                titleEl.innerText = "Yêu cầu tải Expo Go";
                messageEl.innerText = "Máy của bạn chưa cài đặt ứng dụng Expo Go (hoặc link Expo chưa hoạt động). Ứng dụng sẽ chuyển hướng để bạn cài đặt.";
                window.location.href = expoStoreUrl;
            }
        }, 2500);

        // Xóa timer nếu mở Expo thành công
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimeout(timeoutId);
            }
        });
    }
    // B. Môi trường Production (App tải từ Store / Đã Built)
    else {
        let storeUrl = '';
        if (isIOS) storeUrl = APPLE_STORE_URL;
        else if (isAndroid) storeUrl = GOOGLE_PLAY_URL;

        if (!storeUrl) {
            titleEl.innerText = "Thiết bị không hỗ trợ";
            messageEl.innerText = "Vui lòng mở liên kết này trên một trình duyệt di động (iOS hoặc Android) để tiếp tục cài đặt lại mật khẩu.";
            spinnerContainer.style.display = 'none';
            fallbackActionContainer.style.display = 'none';
            return;
        }

        fallbackBtn.href = storeUrl;
        fallbackBtn.innerText = isIOS ? "Tải ứng dụng trên App Store" : "Tải ứng dụng trên Google Play";

        // Thử ngay lập tức mở Deep Link của app
        window.location.href = deepLinkUrl;

        // Cài bộ hẹn giờ (setTimeout) - Nếu sau 2.5 giây trình duyệt VẪN ĐANG mở 
        // (nghĩa là app không bung ra che màn hình lại), ta kết luận user chưa cài ứng dụng!
        const timeoutId = setTimeout(() => {
            // document.hidden sẽ là true nếu app mở lên thành công & Safari/Chrome bị đẩy chìm xuống background
            if (!document.hidden) {
                titleEl.innerText = "Tải Ứng Dụng";
                messageEl.innerText = "Có vẻ như thiết bị chưa cài đặt ứng dụng. Chúng tôi đang đưa bạn tới cửa hàng để tải ứng dụng.";

                // Mở Store thay thế
                window.location.href = storeUrl;
            }
        }, 2500);

        // Trường hợp người dùng có cài app, app sẽ mở lên trơn tru -> Xóa bộ đếm để đề phòng
        // trình duyệt tự ý bay qua store khi user đang dùng app bình thường
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimeout(timeoutId);
            }
        });
    }
});
