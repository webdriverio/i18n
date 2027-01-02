---
id: testlens
title: TestLens
description: "Chuyển thẳng từ một test hoặc lệnh trong giao diện DevTools đến dòng mã nguồn của nó, trong tab Source hoặc trong VS Code, với TestLens."
---

TestLens cung cấp khả năng điều hướng mã thông minh giữa giao diện DevTools và các tệp mã nguồn test của bạn. Nhấp vào bất kỳ test hoặc lệnh nào trong giao diện để mở mã nguồn của nó tại đúng dòng trong tab **Source** của dashboard, và từ đó mở tệp trong VS Code.

**Cách hoạt động:**
- **Phân cấp test trực quan** - Xem cấu trúc test của bạn (suite, test, scenario) dưới dạng cây
- **Ánh xạ mã nguồn** - Mỗi test liên kết đến vị trí chính xác của nó trong các tệp mã nguồn của bạn
- **Điều hướng bằng một cú nhấp** - Nhấp vào bất kỳ test hoặc lệnh nào để hiển thị dòng mã nguồn của nó trong tab **Source**
- **Liên kết trình soạn thảo** - Liên kết **Open in editor** của tab Source sẽ mở tệp tại dòng đó trong VS Code (`vscode://file/...`)

Sự kết nối liền mạch giữa giao diện và mã này giúp tăng tốc quá trình gỡ lỗi bằng cách loại bỏ việc tìm kiếm mã thủ công khi điều tra các test bị lỗi.

## Demo {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)