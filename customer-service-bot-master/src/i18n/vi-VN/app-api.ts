const translation = {
    apiServer: 'Máy chủ API',
    apiKey: 'Khóa API',
    status: 'Trạng thái',
    disabled: 'Đã vô hiệu hóa',
    ok: 'Đang hoạt động',
    copy: 'Sao chép',
    copied: 'Đã sao chép',
    regenerate: 'Tạo lại',
    play: 'Phát',
    pause: 'Tạm dừng',
    playing: 'Đang phát',
    loading: 'Đang tải',
    merMaid: {
        rerender: 'Vẽ lại',
    },
    never: 'Không bao giờ',
    apiKeyModal: {
        apiSecretKey: 'Khóa bí mật API',
        apiSecretKeyTips:
            'Để ngăn chặn lạm dụng API, hãy bảo vệ Khóa API của bạn. Tránh sử dụng nó dưới dạng văn bản thuần túy trong mã phía trước. :)',
        createNewSecretKey: 'Tạo khóa bí mật mới',
        secretKey: 'Khóa bí mật',
        created: 'ĐÃ TẠO',
        lastUsed: 'SỬ DỤNG LẦN CUỐI',
        generateTips: 'Giữ khóa này ở nơi an toàn và dễ truy cập.',
    },
    actionMsg: {
        deleteConfirmTitle: 'Xóa khóa bí mật này?',
        deleteConfirmTips: 'Hành động này không thể hoàn tác.',
        ok: 'OK',
    },
    completionMode: {
        title: 'API Ứng dụng Hoàn thành',
        info: 'Để tạo văn bản chất lượng cao, như bài viết, tóm tắt và dịch thuật, sử dụng API completion-messages với đầu vào của người dùng. Việc tạo văn bản phụ thuộc vào tham số mô hình và mẫu nhắc được thiết lập trong Dify Prompt Engineering.',
        createCompletionApi: 'Tạo Tin nhắn Hoàn thành',
        createCompletionApiTip: 'Tạo Tin nhắn Hoàn thành để hỗ trợ chế độ hỏi đáp.',
        inputsTips:
            '(Tùy chọn) Cung cấp trường đầu vào người dùng dưới dạng cặp khóa-giá trị, tương ứng với biến trong Prompt Eng. Khóa là tên biến, Giá trị là giá trị tham số. Nếu loại trường là Chọn, Giá trị được gửi phải là một trong các lựa chọn được định sẵn.',
        queryTips: 'Nội dung văn bản đầu vào của người dùng.',
        blocking: 'Loại chặn, chờ thực thi hoàn thành và trả về kết quả. (Yêu cầu có thể bị gián đoạn nếu quá trình dài)',
        streaming: 'trả về luồng. Thực hiện trả về luồng dựa trên SSE (Server-Sent Events).',
        messageFeedbackApi: 'Phản hồi tin nhắn (thích)',
        messageFeedbackApiTip:
            'Đánh giá tin nhắn nhận được thay mặt người dùng cuối với thích hoặc không thích. Dữ liệu này có thể xem trong trang Nhật ký & Chú thích và được sử dụng cho việc tinh chỉnh mô hình trong tương lai.',
        messageIDTip: 'ID Tin nhắn',
        ratingTip: 'thích hoặc không thích, null là hủy',
        parametersApi: 'Lấy thông tin tham số ứng dụng',
        parametersApiTip:
            'Lấy tham số Đầu vào đã cấu hình, bao gồm tên biến, tên trường, loại và giá trị mặc định. Thường được sử dụng để hiển thị các trường này trong biểu mẫu hoặc điền giá trị mặc định sau khi client tải.',
    },
    chatMode: {
        title: 'API Ứng dụng Trò chuyện',
        info: 'Cho các ứng dụng trò chuyện đa năng sử dụng định dạng H&Đ, gọi API chat-messages để bắt đầu đối thoại. Duy trì cuộc trò chuyện liên tục bằng cách truyền conversation_id được trả về. Tham số phản hồi và mẫu phụ thuộc vào cài đặt Dify Prompt Eng.',
        createChatApi: 'Tạo tin nhắn trò chuyện',
        createChatApiTip: 'Tạo tin nhắn trò chuyện mới hoặc tiếp tục đối thoại hiện có.',
        inputsTips:
            '(Tùy chọn) Cung cấp trường đầu vào người dùng dưới dạng cặp khóa-giá trị, tương ứng với biến trong Prompt Eng. Khóa là tên biến, Giá trị là giá trị tham số. Nếu loại trường là Chọn, Giá trị được gửi phải là một trong các lựa chọn được định sẵn.',
        queryTips: 'Nội dung đầu vào/câu hỏi của người dùng',
        blocking: 'Loại chặn, chờ thực thi hoàn thành và trả về kết quả. (Yêu cầu có thể bị gián đoạn nếu quá trình dài)',
        streaming: 'trả về luồng. Thực hiện trả về luồng dựa trên SSE (Server-Sent Events).',
        conversationIdTip:
            '(Tùy chọn) ID Cuộc trò chuyện: để trống cho cuộc trò chuyện lần đầu; truyền conversation_id từ ngữ cảnh để tiếp tục đối thoại.',
        messageFeedbackApi: 'Phản hồi người dùng cuối tin nhắn, thích',
        messageFeedbackApiTip:
            'Đánh giá tin nhắn nhận được thay mặt người dùng cuối với thích hoặc không thích. Dữ liệu này có thể xem trong trang Nhật ký & Chú thích và được sử dụng cho việc tinh chỉnh mô hình trong tương lai.',
        messageIDTip: 'ID Tin nhắn',
        ratingTip: 'thích hoặc không thích, null là hủy',
        chatMsgHistoryApi: 'Lấy tin nhắn lịch sử trò chuyện',
        chatMsgHistoryApiTip: 'Trang đầu tiên trả về `limit` thanh mới nhất, theo thứ tự ngược.',
        chatMsgHistoryConversationIdTip: 'ID Cuộc trò chuyện',
        chatMsgHistoryFirstId: 'ID bản ghi trò chuyện đầu tiên trên trang hiện tại. Mặc định là không có.',
        chatMsgHistoryLimit: 'Số lượng trò chuyện được trả về trong một yêu cầu',
        conversationsListApi: 'Lấy danh sách cuộc trò chuyện',
        conversationsListApiTip: 'Lấy danh sách phiên của người dùng hiện tại. Mặc định, 20 phiên cuối cùng được trả về.',
        conversationsListFirstIdTip: 'ID bản ghi cuối cùng trên trang hiện tại, mặc định không có.',
        conversationsListLimitTip: 'Số lượng trò chuyện được trả về trong một yêu cầu',
        conversationRenamingApi: 'Đổi tên cuộc trò chuyện',
        conversationRenamingApiTip: 'Đổi tên cuộc trò chuyện; tên được hiển thị trong giao diện client đa phiên.',
        conversationRenamingNameTip: 'Tên mới',
        parametersApi: 'Lấy thông tin tham số ứng dụng',
        parametersApiTip:
            'Lấy tham số Đầu vào đã cấu hình, bao gồm tên biến, tên trường, loại và giá trị mặc định. Thường được sử dụng để hiển thị các trường này trong biểu mẫu hoặc điền giá trị mặc định sau khi client tải.',
    },
    develop: {
        requestBody: 'Nội dung Yêu cầu',
        pathParams: 'Tham số Đường dẫn',
        query: 'Truy vấn',
    },
};

export default translation;
