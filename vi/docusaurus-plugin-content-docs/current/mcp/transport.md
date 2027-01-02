---
id: transport
title: Phương thức truyền tải
description: "Chạy máy chủ WebdriverIO MCP qua phương thức truyền tải stdio mặc định hoặc qua Streamable HTTP, và chọn chế độ phù hợp cho client của bạn."
---

Máy chủ WebdriverIO MCP hỗ trợ hai chế độ truyền tải: **stdio** (mặc định) và **HTTP**.

## stdio (mặc định) {#stdio-default}

stdio là phương thức truyền tải MCP tiêu chuẩn. AI client khởi chạy máy chủ dưới dạng tiến trình con và giao tiếp qua stdin/stdout.

```json
{
  "mcpServers": {
    "webdriverio": {
      "command": "npx",
      "args": ["-y", "@wdio/mcp"]
    }
  }
}
```

Sử dụng stdio cho các thiết lập cục bộ với Claude Desktop, Claude Code, Cursor và các client tương tự tự quản lý vòng đời của máy chủ.

## HTTP (Streamable HTTP) {#http-streamable-http}

Chế độ HTTP chạy máy chủ như một tiến trình độc lập lắng nghe trên một cổng. Các client kết nối tới máy chủ qua HTTP thay vì khởi chạy nó như một tiến trình con. Sử dụng chế độ này khi:

- Client của bạn không hỗ trợ MCP dựa trên tiến trình con (ví dụ: giao diện web của llama.cpp)
- Bạn muốn chia sẻ một phiên bản máy chủ giữa nhiều client
- Bạn đang chạy trong chế độ bảo mật của Codex, nơi việc thực thi tiến trình con bị hạn chế
- Bạn muốn giữ máy chủ hoạt động xuyên suốt nhiều phiên client

### Khởi động ở chế độ HTTP {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

Máy chủ cung cấp một endpoint duy nhất: `http://localhost:<port>/mcp`

### Tùy chọn đầy đủ {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| Cờ                 | Mặc định                              | Mô tả                                                                                          |
| ------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `--http`           | —                                     | Bật chế độ truyền tải HTTP                                                                     |
| `--port`           | `3000`                                | Cổng để lắng nghe                                                                              |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`             | Các giá trị header `Host` được phép, phân tách bằng dấu phẩy (bảo vệ chống DNS rebinding)      |
| `--allowedOrigins` | _(không có — trình duyệt bị chặn)_    | Các giá trị `Origin` được phép cho CORS, phân tách bằng dấu phẩy. Dùng `*` để cho phép mọi origin. |

### Bảo mật {#security}

**`--allowedHosts`** — Bảo vệ chống lại các cuộc tấn công DNS rebinding. Chỉ những yêu cầu có header `Host` khớp với danh sách này mới được chấp nhận. Giá trị mặc định (`localhost,127.0.0.1,::1`) an toàn cho việc sử dụng cục bộ. Nếu bạn công khai máy chủ trên một giao diện mạng công cộng, hãy thêm hostname của bạn vào đây.

**`--allowedOrigins`** — Kiểm soát những origin trình duyệt nào có thể thực hiện yêu cầu cross-origin (CORS). Theo mặc định, không có origin trình duyệt nào được phép. Điều này chặn truy cập từ các trang web bất kỳ trong khi vẫn cho phép các client không phải trình duyệt (công cụ CLI, API client). Đặt thành `*` để cho phép mọi origin, hoặc liệt kê các origin cụ thể.

Các yêu cầu từ client không phải trình duyệt (không có header `Origin`) không bị kiểm tra CORS; chỉ `--allowedHosts` được áp dụng.

### Kích thước yêu cầu {#request-size}

Các yêu cầu HTTP có phần thân lớn hơn 1 MiB (1.048.576 byte) sẽ bị từ chối với lỗi `413 Payload too large` trước khi đến được trình xử lý MCP.

## Trường hợp sử dụng {#use-cases}

### Giao diện web của llama.cpp {#llamacpp-web-ui}

Giao diện web của llama.cpp chạy trong trình duyệt và gửi header `Origin` với mọi yêu cầu. Hãy khởi động máy chủ với `--allowedOrigins` khớp với origin của giao diện:

```bash
# Giao diện web của llama.cpp chạy tại http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Hoặc cho phép tất cả các origin cục bộ
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

Trong phần cài đặt của llama.cpp, thêm một máy chủ MCP trỏ tới `http://localhost:3000/mcp`.

---

### Chế độ bảo mật của Codex {#codex-secure-mode}

OpenAI Codex chạy trong môi trường sandbox không hỗ trợ tiến trình con. Sử dụng phương thức truyền tải HTTP để Codex có thể truy cập máy chủ MCP đang chạy trên máy chủ của bạn:

```bash
# Khởi động trên máy của bạn
npx @wdio/mcp --http --port 3000
```

Trong cấu hình MCP của Codex, đặt URL máy chủ thành `http://localhost:3000/mcp` (hoặc địa chỉ IP của máy bạn nếu Codex chạy trong máy ảo).

---

### Kiến trúc theo từng yêu cầu {#per-request-architecture}

Mỗi yêu cầu HTTP tạo ra một phiên bản máy chủ MCP mới. Điều này có nghĩa là:

- Client có thể kết nối lại sau khi mất kết nối mà không gặp lỗi.
- Nhiều client có thể kết nối đồng thời (mỗi client nhận một phiên MCP độc lập).
- Trạng thái phiên (trình duyệt/ứng dụng đang hoạt động) được chia sẻ thông qua trạng thái toàn cục, không phải trạng thái truyền tải.

Không có mutex; các yêu cầu được xử lý đồng thời. Tính trạng thái của giao thức MCP (initialize → gọi công cụ) được xử lý theo từng yêu cầu.