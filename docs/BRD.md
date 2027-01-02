# PDF-to-Learning Tool — Business Requirements Document (BRD)

> **Trạng thái:** DRAFT / IN REVIEW  
> **Phiên bản:** v0.2  
> **Ngày cập nhật:** 02/01/2027  
> **Mục đích:** Xác định bối cảnh, mục tiêu, phạm vi, quy trình và yêu cầu nghiệp vụ làm cơ sở xây dựng SRS. Tài liệu này chưa được phê duyệt để triển khai kỹ thuật.

**Quy ước trạng thái**
- `[CONFIRMED]`: Người dùng đã xác nhận.
- `[PROPOSED]`: Đề xuất nghiệp vụ, chưa được người dùng/PO phê duyệt.
- `[ASSUMPTION]`: Giả định tạm thời cần xác minh.
- `[TBD]`: Chưa có đủ thông tin để kết luận.
- `[OUT OF SCOPE]`: Không thuộc phạm vi hiện tại.

---

## 0. Thông tin tài liệu & thuật ngữ

### 0.1. Thông tin chung

| Thuộc tính | Nội dung |
|---|---|
| Tên dự án | PDF-to-Learning Tool |
| Mã dự án | PRJ-PDF-LEARNING |
| Loại hình | [CONFIRMED] Dự án / công cụ độc lập mới |
| Nền tảng | [CONFIRMED] Web Application; hỗ trợ triển khai local và server |
| Phiên bản | v0.2 |
| Trạng thái | DRAFT / IN REVIEW |
| Người lập | Chưa chỉ định |
| Người phê duyệt | Chưa chỉ định |
| Repository | https://github.com/graceynrealli/pdf-to--json |
| Tài liệu đầu vào | BRD_Template_Standard_v2.1.md; các quyết định phạm vi được thống nhất trong trao đổi dự án |

### 0.2. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v0.1 | 02/01/2027 | Khởi tạo BRD theo template chuẩn |
| v0.2 | 02/01/2027 | Bổ sung các định dạng đầu ra có thể lựa chọn (JSON, CSV, Excel); làm rõ mô hình dữ liệu đầu ra và các điểm cần xác nhận |

### 0.3. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Source PDF | Tệp PDF nguồn chứa tài liệu học tập |
| Extraction | Quá trình trích xuất nội dung từ PDF, bao gồm OCR khi cần |
| Unit / Section | Đơn vị nội dung hoặc phần/bài học được nhận diện trong tài liệu |
| Exercise | Bài tập/câu hỏi học tập được tạo hoặc cấu trúc hóa |
| Canonical dataset | Bộ dữ liệu bài tập chuẩn, độc lập với định dạng xuất |
| Export | Quá trình đóng gói dữ liệu bài tập sang định dạng hoặc hệ thống đích |
| Human review | Hoạt động kiểm tra, chỉnh sửa và phê duyệt bởi người dùng có quyền |
| AI provider | Nhà cung cấp mô hình AI được cấu hình để xử lý nội dung |

---

## 1. Bối cảnh kinh doanh & mục tiêu

### 1.1. Hiện trạng, vấn đề và trạng thái mục tiêu

**Bối cảnh hiện tại [ASSUMPTION]**

Nguồn tài liệu học tập thường tồn tại dưới dạng PDF. Để đưa nội dung này thành bài tập có cấu trúc dùng trong hệ thống học tập, người vận hành phải đọc tài liệu, xác định nội dung, biên soạn câu hỏi, nhập đáp án và chuyển đổi dữ liệu thủ công.

**Vấn đề cần giải quyết [ASSUMPTION]**
1. Việc chuyển nội dung PDF thành dữ liệu bài tập có cấu trúc tốn thời gian và công sức.
2. Quá trình biên soạn thủ công dễ phát sinh lỗi định dạng, thiếu đáp án, sai liên kết giữa câu hỏi và Unit.
3. Mỗi hệ thống đích có thể yêu cầu định dạng dữ liệu khác nhau, dẫn đến phải chuyển đổi lặp lại.
4. Khó kiểm soát chất lượng và truy vết câu hỏi về nội dung nguồn nếu thiếu thông tin tham chiếu.
5. Quy trình sử dụng AI cần có bước kiểm tra của con người trước khi đưa dữ liệu vào sử dụng chính thức.

**Trạng thái mục tiêu [PROPOSED]**

Cung cấp một công cụ độc lập cho phép người dùng đưa PDF vào, trích xuất và phân tích nội dung, hỗ trợ AI tạo/cấu trúc hóa bài tập, kiểm tra và phê duyệt kết quả, sau đó xuất dữ liệu theo định dạng đã chọn hoặc chuyển tới hệ thống học tập thông qua API.

### 1.2. Mục tiêu kinh doanh

| ID | Mục tiêu | KPI / Target | Trạng thái |
|---|---|---|---|
| BO-01 | Giảm công sức chuyển tài liệu PDF thành bài tập có cấu trúc | [TBD] Thời gian xử lý trung bình trên một Unit/tài liệu | [PROPOSED] |
| BO-02 | Chuẩn hóa cấu trúc dữ liệu bài tập | Tỷ lệ bản ghi hợp lệ theo schema; mục tiêu cụ thể [TBD] | [PROPOSED] |
| BO-03 | Hỗ trợ tái sử dụng dữ liệu trên nhiều hệ thống | Có thể xuất JSON, CSV, Excel và tích hợp API | [CONFIRMED] về định hướng đầu ra |
| BO-04 | Đảm bảo người dùng kiểm soát chất lượng trước khi phát hành | Kết quả AI chưa được xem là nội dung đã duyệt cho tới khi có phê duyệt | [PROPOSED] |

---

## 2. Phạm vi, ràng buộc và phụ thuộc

### 2.1. Phạm vi triển khai

**Trong phạm vi**

| ID | Hạng mục | Trạng thái |
|---|---|---|
| SCOPE-01 | Công cụ là dự án độc lập, không phải module nhúng trong nền tảng học tập hiện hữu | [CONFIRMED] |
| SCOPE-02 | Hỗ trợ triển khai và vận hành ở môi trường local và server | [CONFIRMED] |
| SCOPE-03 | Tiếp nhận PDF làm đầu vào | [PROPOSED] |
| SCOPE-04 | Trích xuất văn bản từ PDF và hỗ trợ OCR cho tài liệu scan | [PROPOSED] |
| SCOPE-05 | Tự động nhận diện cấu trúc tài liệu, Unit/Section; người dùng kiểm tra và chỉnh sửa tên, thứ tự, phạm vi trang trước khi lưu cấu trúc | [CONFIRMED] |
| SCOPE-06 | Sử dụng AI để tạo hoặc cấu trúc hóa bài tập | [PROPOSED] |
| SCOPE-07 | Kiểm tra dữ liệu, cho phép người dùng review/chỉnh sửa/phê duyệt | [PROPOSED] |
| SCOPE-08 | Xuất dữ liệu JSON, CSV và Excel (.xlsx), cho phép chọn định dạng | [CONFIRMED] |
| SCOPE-09 | Cung cấp khả năng tích hợp với hệ thống học tập thông qua API | [CONFIRMED] về định hướng; chi tiết TBD |

**Ngoài phạm vi ở phiên bản BRD này**

- [OUT OF SCOPE] Xây dựng một nền tảng LMS hoàn chỉnh.
- [OUT OF SCOPE] Quản lý người học, lớp học, điểm số hoặc tiến độ học tập.
- [OUT OF SCOPE] Tự động phát hành nội dung ra môi trường production mà không có bước kiểm soát được thống nhất.
- [OUT OF SCOPE] Cam kết rằng mọi PDF, bất kể chất lượng hoặc cấu trúc, đều có thể trích xuất chính xác tuyệt đối.
- [TBD] Hỗ trợ định dạng đầu vào ngoài PDF như DOCX, PPTX, EPUB, ảnh rời.

### 2.2. Điểm chạm và tác động hệ thống hiện tại

Đây là dự án độc lập mới nên không có hệ thống hiện hữu cần nâng cấp trực tiếp. Việc gửi dữ liệu tới nền tảng học tập bên ngoài được xem là tích hợp, không phải phụ thuộc triển khai vào một LMS cụ thể ở thời điểm BRD.

### 2.3. Giả định, ràng buộc và phụ thuộc

**Giả định**
- [ASSUMPTION] Người dùng có quyền hợp pháp để xử lý tài liệu PDF được tải lên.
- [ASSUMPTION] Chất lượng đầu ra phụ thuộc chất lượng PDF, khả năng trích xuất/OCR, mô hình AI và cấu hình prompt.
- [ASSUMPTION] Người dùng có thể cần xử lý toàn bộ tài liệu hoặc chỉ một phần/Unit được chọn.

**Ràng buộc**
- [CONFIRMED] Hệ thống cần có khả năng chạy local và triển khai trên server.
- [CONFIRMED] Không khóa vào một AI provider duy nhất.
- [CONFIRMED] Đầu ra cần hỗ trợ JSON, CSV, Excel và API integration.
- [PROPOSED] Tệp nguồn và dữ liệu học tập cần được bảo vệ theo quyền truy cập, thời hạn lưu trữ và chính sách xóa được xác định trong SRS.
- [PROPOSED] Phải có kiểm soát quyền sử dụng nội dung trước khi phân phối ra bên ngoài.

**Phụ thuộc**
- Nhà cung cấp AI và quyền truy cập API/model tương ứng.
- Công cụ/thư viện trích xuất PDF và OCR.
- Hệ thống học tập đích, API contract và thông tin xác thực khi triển khai tích hợp.
- Quyền sử dụng và phân phối nội dung nguồn.

---

## 3. Các bên liên quan và nhóm người dùng

### 3.1. Stakeholders

| Bên liên quan | Trách nhiệm | Trạng thái |
|---|---|---|
| Product Owner / Chủ sản phẩm | Xác nhận mục tiêu, phạm vi, ưu tiên và quyết định nghiệp vụ | [TBD] |
| Người vận hành nội dung | Cung cấp PDF, cấu hình xử lý, kiểm tra kết quả | [PROPOSED] |
| Người review nội dung | Đánh giá tính đúng đắn và phê duyệt bài tập | [PROPOSED] |
| Quản trị tích hợp | Cấu hình provider, API và thông tin kết nối | [PROPOSED] |
| Đội phát triển | Phân tích, thiết kế, xây dựng và kiểm thử | [TBD] |

### 3.2. Vai trò người dùng

| Role ID | Vai trò | Nhu cầu / trách nhiệm | Trạng thái |
|---|---|---|---|
| ROLE-01 | OWNER | Quản lý cấu hình và quyền truy cập toàn công cụ | [PROPOSED] |
| ROLE-02 | EDITOR | Tải PDF, cấu hình xử lý, tạo và chỉnh sửa bài tập | [PROPOSED] |
| ROLE-03 | REVIEWER | Kiểm tra, yêu cầu chỉnh sửa, phê duyệt hoặc từ chối kết quả | [PROPOSED] |
| ROLE-04 | INTEGRATION_ADMIN | Quản lý cấu hình AI provider và kết nối hệ thống đích | [PROPOSED] |

Cơ chế đăng nhập, phân quyền chi tiết và việc có cần hỗ trợ người dùng đơn lẻ không cần xác thực là [TBD].

---

## 4. Quy trình nghiệp vụ và phân rã phân hệ

### 4.1. Quy trình nghiệp vụ tổng thể BP-01

**Tên:** Chuyển đổi PDF thành dữ liệu bài tập.

**Trigger:** Người dùng chọn và tải lên một tệp PDF hợp lệ.

**Outcome:** Bộ dữ liệu bài tập được kiểm tra, người có quyền phê duyệt và có thể xuất theo định dạng đã chọn hoặc gửi tới hệ thống đích.

```mermaid
flowchart TD
    A[Chọn và tải PDF] --> B[Kiểm tra tệp và quyền sử dụng]
    B --> C[Trích xuất văn bản / OCR]
    C --> D[Nhận diện Unit và cấu trúc]
    D --> E[Cấu hình yêu cầu bài tập]
    E --> F[AI tạo / cấu trúc hóa bài tập]
    F --> G[Kiểm tra schema và nội dung]
    G --> H[Người dùng review và chỉnh sửa]
    H --> I{Phê duyệt?}
    I -->|Không| J[Yêu cầu chỉnh sửa / Từ chối]
    J --> H
    I -->|Có| K[Kiểm tra quyền phân phối]
    K --> L[Chọn định dạng xuất / API]
    L --> M[Export hoặc gửi hệ thống đích]
```

| Bước | Actor | Input | Output | Ngoại lệ chính |
|---|---|---|---|---|
| 1. Tiếp nhận PDF | EDITOR | Tệp PDF | Tài liệu được ghi nhận | Tệp lỗi, không hỗ trợ, vượt giới hạn |
| 2. Kiểm tra quyền sử dụng | EDITOR / OWNER | Thông tin nguồn và quyền | Trạng thái quyền sử dụng | Thiếu căn cứ hoặc không được phép phân phối |
| 3. Trích xuất | Hệ thống | PDF | Văn bản/trang/metadata trích xuất | PDF scan, mã hóa, lỗi OCR |
| 4. Phân tích cấu trúc | Hệ thống / EDITOR | Nội dung trích xuất | Unit/Section và cấu trúc | Không nhận diện được cấu trúc |
| 5. Cấu hình | EDITOR | Phạm vi, ngôn ngữ, dạng bài, số lượng, độ khó | Processing configuration | Thiếu cấu hình bắt buộc |
| 6. Tạo bài tập | AI service | Nội dung và cấu hình | Exercise draft | Provider lỗi, timeout, kết quả không hợp lệ |
| 7. Kiểm tra | Hệ thống | Exercise draft | Validation result | Sai schema, thiếu trường, nội dung đáng ngờ |
| 8. Review | REVIEWER / EDITOR theo quyền | Draft và validation | Approved / Rejected / Revision requested | Chưa đủ thông tin để duyệt |
| 9. Phân phối | Người có quyền | Nội dung đã duyệt và quyền sử dụng | Export file / API result | Không đủ quyền hoặc API lỗi |

### 4.2. Phân rã phân hệ

| MOD ID | Phân hệ | Mục tiêu | Ưu tiên | Trạng thái |
|---|---|---|---|---|
| MOD-01 | Document Intake | Tiếp nhận và quản lý PDF nguồn | Must | [PROPOSED] |
| MOD-02 | PDF Extraction & OCR | Trích xuất nội dung | Must | [PROPOSED] |
| MOD-03 | Document Structuring | Nhận diện Unit/Section và cấu trúc | Must | [PROPOSED] |
| MOD-04 | Processing Configuration | Cấu hình phạm vi và yêu cầu tạo bài tập | Must | [PROPOSED] |
| MOD-05 | AI Provider Management | Hỗ trợ nhiều AI provider | Must | [CONFIRMED] về định hướng |
| MOD-06 | Exercise Generation | Tạo/cấu trúc hóa bài tập | Must | [PROPOSED] |
| MOD-07 | Validation & Review | Kiểm tra, chỉnh sửa, phê duyệt | Must | [PROPOSED] |
| MOD-08 | Multi-format Export | Xuất JSON, CSV, Excel | Must | [CONFIRMED] |
| MOD-09 | Platform API Integration | Gửi dữ liệu tới hệ thống học tập | Should | [CONFIRMED] về định hướng |
| MOD-10 | User & Access Management | Quản lý người dùng và quyền | Should | [PROPOSED] |
| MOD-11 | Processing History & Audit | Theo dõi lịch sử và hoạt động | Should | [PROPOSED] |
| MOD-12 | Rights & Distribution Control | Quản lý quyền xử lý/phân phối nội dung | Must | [PROPOSED] |

---

## 5. Yêu cầu nghiệp vụ và quy tắc cốt lõi

### 5.1. Yêu cầu nghiệp vụ

| Req ID | Module | Mô tả yêu cầu | Ưu tiên | Trạng thái |
|---|---|---|---|---|
| REQ-01 | MOD-01 | Người dùng có thể tải lên PDF để bắt đầu quy trình xử lý | Must | [PROPOSED] |
| REQ-02 | MOD-01 | Người dùng có thể xem thông tin và trạng thái xử lý của tài liệu | Must | [PROPOSED] |
| REQ-03 | MOD-02 | Hệ thống trích xuất nội dung văn bản từ PDF và hỗ trợ OCR khi cần | Must | [PROPOSED] |
| REQ-04 | MOD-03 | Hệ thống tự động nhận diện Unit/Section candidates và cho phép người dùng kiểm tra/chỉnh sửa tên, thứ tự, phạm vi trang | Must | [CONFIRMED] workflow direction; detection details TBD |
| REQ-05 | MOD-04 | Người dùng có thể chọn phạm vi xử lý toàn tài liệu hoặc phần/Unit được chọn | Must | [PROPOSED] |
| REQ-06 | MOD-04 | Người dùng có thể cấu hình ngôn ngữ, loại bài tập, số lượng và độ khó; MVP hỗ trợ multiple choice, fill in the blank, matching, word formation và cho phép mở rộng để xử lý loại bài tập khác xuất hiện trong PDF nguồn | Must | [CONFIRMED] core types and extensibility direction; additional-type schema/handling TBD |
| REQ-07 | MOD-05 | Hệ thống hỗ trợ cấu hình và sử dụng nhiều AI provider thay vì phụ thuộc một nhà cung cấp | Must | [CONFIRMED] |
| REQ-08 | MOD-06 | Hệ thống hỗ trợ hai chế độ xử lý riêng: tạo bài tập mới từ nội dung nguồn và trích xuất/tái cấu trúc bài tập đã có trong PDF; chế độ được xác định cho từng processing job | Must | [CONFIRMED] |
| REQ-09 | MOD-07 | Hệ thống kiểm tra cấu trúc dữ liệu đầu ra trước khi cho phép phê duyệt | Must | [PROPOSED] |
| REQ-10 | MOD-07 | Người dùng có quyền có thể xem, chỉnh sửa, duyệt hoặc từ chối bài tập | Must | [PROPOSED] |
| REQ-11 | MOD-08 | Hệ thống hỗ trợ xuất dữ liệu bài tập ở định dạng JSON | Must | [CONFIRMED] |
| REQ-12 | MOD-08 | Hệ thống hỗ trợ xuất dữ liệu bài tập ở định dạng CSV | Must | [CONFIRMED] |
| REQ-13 | MOD-08 | Hệ thống hỗ trợ xuất dữ liệu bài tập ở định dạng Excel (.xlsx) | Must | [CONFIRMED] |
| REQ-14 | MOD-08 | Người dùng có thể lựa chọn định dạng đầu ra khi thực hiện export | Must | [CONFIRMED] |
| REQ-15 | MOD-09 | Hệ thống có định hướng gửi dữ liệu tới nền tảng học tập thông qua API | Should | [CONFIRMED] về định hướng; contract [TBD] |
| REQ-16 | MOD-12 | Hệ thống ghi nhận căn cứ/quyền sử dụng nội dung trước khi phân phối | Must | [PROPOSED] |
| REQ-17 | MOD-11 | Hệ thống lưu lịch sử xử lý và kết quả các lần chạy | Should | [PROPOSED] |

### 5.2. Quy tắc nghiệp vụ

| Rule ID | Nội dung | Trạng thái |
|---|---|---|
| BR-01 | Dữ liệu bài tập được quản lý dưới một cấu trúc chuẩn độc lập với định dạng export. | [PROPOSED] |
| BR-02 | JSON, CSV và Excel là các cách biểu diễn/phân phối cùng một bộ dữ liệu chuẩn; không được tạo ba nguồn dữ liệu nghiệp vụ riêng biệt. | [PROPOSED] |
| BR-03 | Kết quả do AI tạo ra mặc định ở trạng thái nháp/chờ review, không tự động được xem là đã phê duyệt. | [PROPOSED] |
| BR-04 | Chỉ dữ liệu đã được phê duyệt mới đủ điều kiện export/phân phối chính thức, trừ trường hợp export bản nháp được cho phép rõ ràng trong cấu hình quyền. | [PROPOSED] |
| BR-05 | Việc có thể trích xuất hoặc tạo nội dung không đồng nghĩa với việc có quyền phân phối nội dung đó. | [PROPOSED] |
| BR-06 | Không được âm thầm chuyển một dạng bài tập không hỗ trợ thành dạng khác; hệ thống phải báo rõ dạng không hỗ trợ hoặc yêu cầu người dùng lựa chọn thay thế. | [PROPOSED] |
| BR-07 | Mỗi kết quả xử lý cần có khả năng truy vết về tài liệu nguồn và phạm vi nội dung được sử dụng khi dữ liệu nguồn cho phép. | [PROPOSED] |
| BR-08 | Mỗi export request chỉ tạo đúng một định dạng được người dùng chọn trong initial scope; tạo nhiều định dạng trong cùng request không thuộc initial scope. | [CONFIRMED — PD-10] |
| BR-09 | Việc gửi API phải tuân theo contract, xác thực và quy tắc idempotency do hệ thống đích thống nhất. | [TBD] |

### 5.3. Vòng đời trạng thái

**Vòng đời đề xuất cho một processing job:**

`UPLOADED → EXTRACTING → EXTRACTED → STRUCTURING → READY_FOR_AI → PROCESSING → VALIDATING → NEEDS_REVIEW → APPROVED → EXPORTED`

Trạng thái ngoại lệ đề xuất: `FAILED`, `CANCELLED`, `BLOCKED_RIGHTS`, `REJECTED`.

Các điều kiện chuyển trạng thái, khả năng retry, xử lý một phần và phân quyền chuyển trạng thái cần được đặc tả trong SRS.

### 5.4. Loại bài tập

Bốn dạng dưới đây là core exercise types đã được PO chốt cho MVP. Sản phẩm đồng thời phải giữ khả năng mở rộng để hỗ trợ dạng bài khác xuất hiện trong PDF nguồn; schema, validation, UI và export mapping cho dạng bổ sung vẫn [TBD] (PD-02).

| Exercise type | Mô tả | Trạng thái |
|---|---|---|
| multiple_choice | Câu hỏi lựa chọn một hoặc nhiều đáp án | [CONFIRMED — PD-02] |
| fill_in_the_blank | Điền từ/cụm từ còn thiếu | [CONFIRMED — PD-02] |
| matching | Ghép cặp nội dung | [CONFIRMED — PD-02] |
| word_formation | Biến đổi từ theo ngữ cảnh | [CONFIRMED — PD-02] |

---

## 6. Dữ liệu, báo cáo, thông báo và tích hợp

### 6.1. Dữ liệu cốt lõi

| DATA ID | Đối tượng | Thuộc tính nghiệp vụ chính | Trạng thái |
|---|---|---|---|
| DATA-01 | Source Document | Tên tệp, nguồn, loại tệp, kích thước, trạng thái, quyền sử dụng, thời điểm tải lên | [PROPOSED] |
| DATA-02 | Extracted Content | Nội dung trích xuất, số trang, vị trí tham chiếu, trạng thái OCR | [PROPOSED] |
| DATA-03 | Document Structure | Unit, Section, tiêu đề, thứ tự, trang bắt đầu/kết thúc | [PROPOSED] |
| DATA-04 | Processing Configuration | Phạm vi, ngôn ngữ, dạng bài, số lượng, độ khó, provider/model | [PROPOSED] |
| DATA-05 | Exercise Dataset | Unit/topic, câu hỏi, lựa chọn, đáp án, giải thích, loại bài, độ khó, tham chiếu nguồn | [PROPOSED] |
| DATA-06 | Review Record | Người review, kết quả, nhận xét, thời điểm, phiên bản dữ liệu | [PROPOSED] |
| DATA-07 | Export Record | Định dạng, bộ dữ liệu, người thực hiện, thời điểm, kết quả | [PROPOSED] |
| DATA-08 | Provider Configuration | Provider, model, trạng thái cấu hình, thông tin kết nối được bảo vệ | [PROPOSED] |
| DATA-09 | Rights Record | Chủ thể/quyền, căn cứ sử dụng, phạm vi được phép, thời hạn, bằng chứng | [PROPOSED] |

### 6.2. Đầu vào và đầu ra nghiệp vụ

**Đầu vào**

1. **PDF nguồn:** tài liệu học tập cần chuyển đổi.
2. **Cấu hình xử lý:** phạm vi toàn bộ tài liệu hoặc Unit/Section; ngôn ngữ; loại bài tập; số lượng; độ khó.
3. **Cấu hình AI:** provider, model và quy tắc/prompt xử lý.
4. **Thông tin quyền sử dụng:** nguồn tài liệu, căn cứ/quyền xử lý và quyền phân phối.
5. **Cấu hình tích hợp:** hệ thống đích, API contract và thông tin xác thực khi bật tích hợp.

Các trường chi tiết và trường bắt buộc của từng đầu vào là [TBD] để đặc tả trong SRS.

**Đầu ra chính**

Bộ dữ liệu bài tập chuẩn đã qua kiểm tra và quy trình review/phê duyệt. Các trường nghiệp vụ dự kiến gồm:
- Unit/topic và thông tin phân loại.
- Loại bài tập.
- Nội dung câu hỏi và các lựa chọn (nếu có).
- Đáp án đúng.
- Giải thích/ghi chú.
- Độ khó.
- Tham chiếu tài liệu nguồn/trang/đoạn nếu có.
- Trạng thái kiểm tra và phê duyệt.

**Các hình thức phân phối**

| Định dạng | Mục đích | Quy ước nghiệp vụ đề xuất |
|---|---|---|
| JSON | Dữ liệu có cấu trúc, tích hợp hệ thống | Giữ cấu trúc lồng nhau và các quan hệ của dataset |
| CSV | Trao đổi dữ liệu dạng bảng | Thông thường một dòng cho một câu hỏi; quy tắc biểu diễn lựa chọn/đáp án nhiều phần cần chốt |
| Excel (.xlsx) | Review và thao tác dữ liệu bằng bảng tính | Có thể tổ chức nhiều sheet theo Unit hoặc loại bài; cách bố trí cụ thể [PROPOSED] |
| API | Gửi dữ liệu tới hệ thống học tập | Theo API contract của hệ thống đích [TBD] |

**Nguyên tắc:** Canonical dataset là nguồn dữ liệu chuẩn. Exporter chuyển đổi dataset sang định dạng được chọn. Thay đổi định dạng xuất không được làm thay đổi nội dung nghiệp vụ gốc.

### 6.3. Báo cáo

Chưa có yêu cầu báo cáo quản trị được xác nhận. [TBD] Có thể xem xét thống kê số tài liệu đã xử lý, số bài tập tạo thành công, tỷ lệ cần review, lỗi theo công đoạn và lịch sử export.

### 6.4. Thông báo

Chưa xác nhận kênh thông báo. [TBD] Có thể xem xét thông báo trong ứng dụng về hoàn tất xử lý, lỗi xử lý, yêu cầu review và kết quả tích hợp.

### 6.5. Tích hợp hệ thống bên ngoài

| INT ID | Hệ thống | Mục đích | Hướng trao đổi | Trạng thái |
|---|---|---|---|---|
| INT-01 | AI providers | Gửi nội dung/cấu hình và nhận kết quả AI | Hai chiều | [CONFIRMED] hỗ trợ đa provider; danh sách provider TBD |
| INT-02 | Learning platform / LMS | Gửi bộ dữ liệu bài tập đã được phép phân phối | Gửi đi | [CONFIRMED] định hướng API; hệ thống và contract TBD |
| INT-03 | Local/server storage | Lưu PDF, dữ liệu xử lý và file export | Hai chiều | [PROPOSED] lựa chọn công nghệ TBD |

---

## 7. Trải nghiệm và yêu cầu phi chức năng mức nghiệp vụ

### 7.1. Định hướng trải nghiệm

- Nền tảng giao diện: [CONFIRMED] Web Application. Các client khác chưa nằm trong baseline.
- Ngôn ngữ giao diện: [TBD].
- Người dùng cần theo dõi được tài liệu đang ở công đoạn nào và lỗi phát sinh tại công đoạn nào. [PROPOSED]
- Người dùng cần kiểm tra và chỉnh sửa bài tập trước khi phê duyệt. [PROPOSED]
- Người dùng cần chọn định dạng đầu ra trước khi export. [CONFIRMED]
- Môi trường triển khai: local và server. [CONFIRMED]

### 7.2. NFR mức nghiệp vụ

| NFR ID | Nhóm | Kỳ vọng | Trạng thái |
|---|---|---|---|
| NFR-01 | Quy mô | Số người dùng đồng thời, số PDF/ngày, kích thước tối đa và độ dài tài liệu [TBD] | [TBD] |
| NFR-02 | Hiệu năng | Thời gian xử lý phụ thuộc số trang, OCR và provider; SLA cụ thể [TBD] | [TBD] |
| NFR-03 | Độ sẵn sàng | Phạm vi uptime, chế độ offline và yêu cầu hoạt động khi mất mạng [TBD] | [TBD] |
| NFR-04 | Bảo mật | Bảo vệ PDF, dữ liệu bài tập, thông tin xác thực provider và API; phân quyền theo vai trò | [PROPOSED] |
| NFR-05 | Lưu trữ | Thời hạn lưu PDF, dữ liệu trích xuất, kết quả AI và file export; cơ chế xóa [TBD] | [TBD] |
| NFR-06 | Tương thích | Trình duyệt, hệ điều hành và yêu cầu môi trường local/server [TBD] | [TBD] |
| NFR-07 | Khả năng mở rộng | Có thể bổ sung AI provider, loại bài tập và định dạng export mà không phải thay đổi toàn bộ quy trình nghiệp vụ | [PROPOSED] |
| NFR-08 | Khả năng truy vết | Ghi nhận provider/model, phiên bản cấu hình/prompt, trạng thái xử lý và lỗi để phục vụ kiểm tra | [PROPOSED] |

---

## 8. Tiêu chí nghiệm thu, lộ trình và quản trị

### 8.1. Tiêu chí nghiệm thu nghiệp vụ

Các tiêu chí dưới đây là đề xuất cho baseline nghiệm thu, cần PO xác nhận trước khi chuyển thành acceptance criteria chính thức.

| BAC ID | Liên kết | Tiêu chí | Trạng thái |
|---|---|---|---|
| BAC-01 | BO-03 / REQ-01 | Người dùng có thể cung cấp một PDF hợp lệ để bắt đầu xử lý | [PROPOSED] |
| BAC-02 | REQ-03 | Hệ thống trích xuất được nội dung từ PDF có text layer và báo lỗi rõ ràng khi không xử lý được | [PROPOSED] |
| BAC-03 | REQ-04/05 | Người dùng có thể xác định phạm vi nội dung cần xử lý sau khi hệ thống nhận diện cấu trúc và người dùng kiểm tra/chỉnh sửa Unit/Section | [CONFIRMED] workflow direction; detailed scope rules TBD |
| BAC-04 | REQ-07 | Có thể cấu hình và chọn giữa nhiều AI provider | [PROPOSED] |
| BAC-05 | REQ-09/10 | Kết quả được kiểm tra và có thể review trước khi phê duyệt | [PROPOSED] |
| BAC-06 | REQ-11 | Có thể xuất dataset đã chọn thành JSON | [PROPOSED] |
| BAC-07 | REQ-12 | Có thể xuất dataset đã chọn thành CSV | [PROPOSED] |
| BAC-08 | REQ-13 | Có thể xuất dataset đã chọn thành Excel (.xlsx) | [PROPOSED] |
| BAC-09 | REQ-14 | Người dùng có thể chọn định dạng đầu ra | [PROPOSED] |
| BAC-10 | REQ-15 | Có thể gửi dữ liệu tới hệ thống đích theo API contract đã thống nhất | [PROPOSED] |
| BAC-11 | REQ-16 | Hệ thống chặn hoặc cảnh báo phân phối khi chưa có căn cứ quyền phù hợp theo chính sách được duyệt | [PROPOSED] |

### 8.2. Lộ trình phát hành dự kiến

| Phase | Phạm vi dự kiến | Điều kiện chuyển phase |
|---|---|---|
| Phase 0 — Foundation | Chốt BRD/SRS, kiến trúc, repo, môi trường local/server và các contract nền tảng | BRD/SRS được duyệt |
| Phase 1 — PDF Intake & Extraction | Tải PDF, kiểm tra file, trích xuất text/OCR và quản lý trạng thái | Kiểm thử extraction đạt tiêu chí |
| Phase 2 — AI Processing | Multi-provider, cấu hình xử lý, tạo/cấu trúc hóa bài tập | Schema và kết quả AI có thể kiểm tra |
| Phase 3 — Review & Validation | Validation, editor, review và approval | Luồng review được nghiệm thu |
| Phase 4 — Export & Integration | JSON, CSV, Excel và API integration | Export contract/API contract được duyệt |
| Phase 5 — Hardening | Bảo mật, hiệu năng, logging, retry, backup và triển khai | Đạt tiêu chí Go-live |

Mốc thời gian, ngân sách và nhân sự: [TBD].

### 8.3. Điểm mở cần chốt

| ID | Hạng mục | Câu hỏi cần xác nhận | Trạng thái |
|---|---|---|---|
| Q-01 | Nền tảng | Giao diện sản phẩm là web application hay cần CLI/desktop client? | **Closed** — Web Application [CONFIRMED] ngày 02/01/2027 |
| Q-02 | PDF | Text extraction first; numeric file/page limits and supported PDF types TBD pending sample PDFs and deployment capacity (PD-13). | Partially resolved; limits/scope TBD |
| Q-03 | OCR | OCR extension point; scanned-PDF MVP scope, languages, engine and confidence policy TBD pending representative-PDF evaluation (PD-13). | Partially resolved; scope TBD |
| Q-04 | Cấu trúc | Tự động nhận diện Unit/Section và cho phép người dùng kiểm tra/chỉnh sửa tên, thứ tự, phạm vi trang (PD-01, Option C) | Resolved — CONFIRMED |
| Q-05 | Exercise types | MVP gồm multiple choice, fill in the blank, matching, word formation; có khả năng mở rộng để hỗ trợ loại khác xuất hiện trong PDF. Cơ chế/schema cho loại bổ sung TBD (PD-02) | Resolved — CONFIRMED (scope direction) |
| Q-06 | Nội dung | Hỗ trợ cả tạo bài tập mới và trích xuất/tái cấu trúc bài tập có sẵn như hai chế độ xử lý riêng; chọn chế độ cho từng job. Provenance và khác biệt chi tiết giữa hai pipeline TBD (PD-03). | Resolved — [CONFIRMED] scope; details TBD |
| Q-07 | AI providers | Admin quản lý tập trung; editor chỉ chọn cấu hình enabled. Provider/model ban đầu TBD (PD-06). | Partially resolved; catalogue TBD |
| Q-08 | AI configuration | Admin quản lý provider/model config; quyền chỉnh prompt/parameters chi tiết TBD (PD-06). | Partially resolved; details TBD |
| Q-09 | Review | Draft export chỉ dùng nội bộ và phải gắn nhãn; API/public distribution cần approval và rights gate (PD-04). | Resolved — CONFIRMED |
| Q-10 | Users/RBAC | Local single-user; server deployment yêu cầu authentication/RBAC. Role matrix TBD (PD-05). | Resolved — split confirmed; details TBD |
| Q-11 | Deployment | Define local/server topology, supported OS, container, storage and backup before architecture freeze; values TBD (PD-14). | Open — TBD |
| Q-12 | API | Target platform/API docs/sandbox/auth/payload contract chưa được cung cấp (PD-11). | Blocked — external input required |
| Q-13 | JSON | Tool sở hữu canonical exercise schema có version; field/versioning contract TBD (PD-07). | Resolved — approach confirmed; details TBD |
| Q-14 | CSV | Normalized multi-file CSV package; JSON-in-cell fallback nếu consumer không nhận package (PD-08). Contract TBD. | Resolved — approach confirmed; details TBD |
| Q-15 | Excel | Exercises + Options + MatchingPairs + Metadata sheets liên kết exercise_id (PD-09); columns/format TBD. | Resolved — approach confirmed; details TBD |
| Q-16 | Rights | Uploader ghi source/basis/evidence; designated owner/reviewer duyệt distribution. Approver/evidence standard TBD (PD-12). | Resolved — workflow confirmed; details TBD |
| Q-17 | Retention | Define retention/deletion by data class before architecture freeze; durations TBD (PD-14). | Open — TBD |
| Q-18 | Scale/SLA | Derive measurable NFR từ workload profile; không tự đặt SLA/limits khi chưa có dữ liệu (PD-15). | Open — evidence required |

### 8.4. Rủi ro

| Risk ID | Rủi ro | Mức độ | Giảm thiểu |
|---|---|---|---|
| RSK-01 | PDF scan hoặc bố cục phức tạp làm giảm độ chính xác extraction/OCR | Cao | Đánh giá chất lượng đầu vào, hiển thị cảnh báo và cho phép review nội dung trích xuất |
| RSK-02 | AI tạo câu hỏi/đáp án sai hoặc không bám nội dung nguồn | Cao | Validation, human review, truy vết nguồn và không tự động publish |
| RSK-03 | Phụ thuộc vào giới hạn, chi phí hoặc thay đổi API của AI provider | Trung bình/Cao | Adapter đa provider, timeout, retry có kiểm soát và theo dõi chi phí |
| RSK-04 | Vi phạm bản quyền khi xử lý hoặc phân phối nội dung PDF | Cao | Rights gate, ghi nhận căn cứ sử dụng, giới hạn hành động theo quyền |
| RSK-05 | Khác biệt schema giữa công cụ và LMS đích | Cao | Chốt canonical schema và API contract trước tích hợp |
| RSK-06 | Dữ liệu nhạy cảm hoặc API key bị lộ | Cao | Bảo vệ secret, giới hạn quyền, không trả secret về client, audit |
| RSK-07 | CSV/Excel làm mất cấu trúc dữ liệu lồng nhau hoặc biểu diễn sai đáp án | Trung bình | Định nghĩa mapping/export contract và kiểm thử round-trip khi phù hợp |

### 8.5. Nhật ký quyết định

| DEC ID | Quyết định | Trạng thái |
|---|---|---|
| DEC-01 | Xây dựng thành dự án/công cụ độc lập, không nhúng vào LMS hiện hữu | [CONFIRMED] |
| DEC-02 | Hỗ trợ triển khai local và server | [CONFIRMED] |
| DEC-03 | Hỗ trợ nhiều AI provider | [CONFIRMED] |
| DEC-04 | Hỗ trợ JSON và API integration | [CONFIRMED] |
| DEC-05 | Bổ sung CSV và Excel (.xlsx) là các định dạng đầu ra | [CONFIRMED] |
| DEC-06 | Cho phép người dùng chọn định dạng đầu ra | [CONFIRMED] |
| DEC-07 | Canonical dataset dùng chung cho các exporter; chi tiết schema và mapping vẫn cần đặc tả | [PROPOSED] |
| DEC-08 | AI output cần được validation và human review trước khi được xem là nội dung đã duyệt | [PROPOSED] |
| DEC-09 | Giao diện sản phẩm là Web Application; không suy ra có native mobile/desktop client | [CONFIRMED] |
| DEC-10 | Hỗ trợ generate_new và extract_restructure như hai processing mode riêng, chọn theo từng job | [CONFIRMED] |
| DEC-11 | Draft export chỉ dùng nội bộ; API/public distribution cần approval và rights gate | [CONFIRMED] |
| DEC-12 | Local single-user; server deployment cần authentication/RBAC | [CONFIRMED] |
| DEC-13 | Provider/model config do admin quản lý tập trung; editor chỉ chọn cấu hình enabled | [CONFIRMED] |
| DEC-14 | Tool sở hữu versioned canonical exercise schema; JSON/CSV/XLSX contract chi tiết TBD | [CONFIRMED] approach |
| DEC-15 | CSV normalized package với JSON-in-cell fallback; XLSX nhiều sheet liên kết exercise_id | [CONFIRMED] approach |
| DEC-16 | Một format cho mỗi export request trong initial scope | [CONFIRMED] |
| DEC-17 | Rights evidence do uploader ghi nhận; designated owner/reviewer duyệt distribution | [CONFIRMED] workflow |
| DEC-18 | Job progress dùng SSE với polling fallback | [CONFIRMED] approach |

---

## 9. Phê duyệt

Tài liệu hiện ở trạng thái **DRAFT / IN REVIEW**. Việc lưu tài liệu vào repository không đồng nghĩa với việc BRD đã được PO/Sponsor phê duyệt hoặc cho phép bắt đầu triển khai.

| Vai trò | Người xác nhận | Trạng thái |
|---|---|---|
| Sponsor / Chủ sản phẩm | Chưa chỉ định | Pending |
| Product Owner | Chưa chỉ định | Pending |
| PM / BA | Chưa chỉ định | Pending |
| Tech Lead / Solution Architect | Chưa chỉ định | Pending |

---

## Phụ lục A — Nguyên tắc đầu ra nhiều định dạng

1. Bộ dữ liệu bài tập chuẩn (canonical dataset) là nguồn dữ liệu nghiệp vụ duy nhất sau bước review/approval.
2. JSON phù hợp với dữ liệu có cấu trúc và tích hợp máy-máy.
3. CSV phù hợp với trao đổi dữ liệu dạng bảng; các trường phức hợp cần mapping rõ ràng.
4. Excel (.xlsx) phù hợp với kiểm tra và thao tác thủ công; cấu trúc workbook cụ thể sẽ được chốt ở SRS.
5. [CONFIRMED — PD-10] Người dùng chọn đúng một định dạng cho mỗi export request trong initial scope. Tạo nhiều định dạng trong cùng một request chưa thuộc initial scope.
6. Không được làm mất dữ liệu nghiệp vụ quan trọng một cách âm thầm. Nếu định dạng không biểu diễn trực tiếp được cấu trúc nào, exporter phải có quy tắc mapping hoặc cảnh báo.

## Phụ lục B — Lưu ý về quyền sử dụng nội dung

Việc sở hữu hoặc mua một bản PDF không mặc nhiên đồng nghĩa với quyền sao chép, tạo tác phẩm phái sinh hoặc phân phối lại nội dung, bài tập, lời giải hay đáp án. Việc dùng AI để diễn đạt lại nội dung cũng không tự động loại bỏ rủi ro bản quyền. Trước khi đưa nội dung ra hệ thống học tập hoặc phân phối cho người khác, cần xác định căn cứ quyền sử dụng phù hợp. Chính sách pháp lý cụ thể và trách nhiệm phê duyệt cần được PO/chủ sở hữu nội dung xác nhận.

---

**Kết thúc tài liệu — PDF-to-Learning Tool BRD v0.2 (DRAFT / IN REVIEW).**
