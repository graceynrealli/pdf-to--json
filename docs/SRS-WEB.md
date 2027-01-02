# PDF-to-Learning Tool — Software Requirements Specification (SRS Web)

> **Trạng thái:** DRAFT / IN REVIEW  
> **Phiên bản:** v0.14  
> **Ngày cập nhật:** 02/01/2027  
> **Tài liệu nguồn:** [BRD v0.2](./BRD.md), `digo_srs_template_web.md` (Template v2.2 Standard)  
> **Phạm vi:** Đặc tả hệ thống Web độc lập; các tác vụ xử lý nền được mô tả trong cùng SRS.  
> **Lưu ý:** Tài liệu này chưa được PO phê duyệt và không phải giấy phép bắt đầu coding/deployment.

## Quy ước trạng thái và mức độ tin cậy

- `[CONFIRMED]`: Người dùng đã trực tiếp xác nhận.
- `[PROPOSED]`: Đề xuất thiết kế/nghiệp vụ để PO xem xét; chưa được phê duyệt.
- `[ASSUMPTION]`: Giả định tạm thời, cần xác minh.
- `[TBD]`: Chưa đủ thông tin để đặc tả kết luận.
- `[OUT OF SCOPE]`: Không thuộc phạm vi hiện tại.
- `[N/A]`: Không áp dụng, có nêu lý do.

**Nguyên tắc kế thừa:** SRS không tự nâng trạng thái của BRD. Một yêu cầu chỉ được ghi `[CONFIRMED]` khi có quyết định xác nhận rõ ràng. Việc đưa nội dung vào tài liệu hoặc commit tài liệu không đồng nghĩa với phê duyệt.

---

# TẦNG 1: ĐỊNH KHUNG TỔNG THỂ

## 1. Document Information & Design Anchor

### 1.1. Thông tin tài liệu & lịch sử phiên bản

| Thuộc tính | Nội dung |
|---|---|
| Tên hệ thống | PDF-to-Learning Tool |
| Mã dự án | PRJ-PDF-LEARNING |
| Phạm vi tài liệu | Toàn hệ thống Web, gồm UI, API và background jobs |
| Nền tảng giao diện | Web Application [CONFIRMED] |
| Môi trường triển khai | Local và Server [CONFIRMED] |
| Phiên bản / Trạng thái | v0.11 / DRAFT - IN REVIEW |
| Ngày cập nhật | 02/01/2027 |
| Người lập / Người duyệt | Chưa chỉ định / Chưa chỉ định |
| Tài liệu tham chiếu | BRD v0.2; SRS Web Template v2.2 |

| Phiên bản | Ngày | Người sửa | Nội dung thay đổi | Mục bị ảnh hưởng |
|---|---|---|---|---|
| v0.1 | 02/01/2027 | Draft | Khởi tạo SRS Web từ BRD v0.2 và template Web | Toàn tài liệu |
| v0.2 | 02/01/2027 | Draft | Đồng bộ trạng thái nền tảng Web; phân biệt ID module của SRS với BRD; bổ sung crosswalk và làm rõ giới hạn xác nhận export | 1, 2, 3, 6, 13 |
| v0.3 | 02/01/2027 | Draft | Đồng bộ sitemap, Screen Registry, module detail và traceability về cùng 8 WEB-MOD | 1, 3, 6, 13 |
| v0.4 | 02/01/2027 | Draft | Tách namespace SBR khỏi BRD BR để loại bỏ ID collision | 1, 6, 8, 13 |
| v0.5 | 02/01/2027 | Draft | Bổ sung User Flow và Status Lifecycle đề xuất cho 8 WEB-MOD | 6 |
| v0.6 | 02/01/2027 | Draft | Liên kết phụ lục Screen Specification A-F cho 14 màn hình ưu tiên | 6.9 |
| v0.7 | 02/01/2027 | Draft | Hoàn thiện A-F coverage cho toàn bộ 21 màn hình trong Screen Registry | 6.9 |
| v0.8 | 02/01/2027 | Draft | Bổ sung AC-24..AC-36 để mọi FR-01..FR-36 có ít nhất một AC | 12, 13 |
| v0.9 | 02/01/2027 | Draft | Sửa mapping REQ→FR/SBR/AC để không gán trùng hoặc gán sai phạm vi yêu cầu | 13 |
| v0.10 | 02/01/2027 | Draft | Mở rộng AC-37..AC-70 sau FR × scenario coverage review; bổ sung integrity, rights, mode, export và recovery cases; giữ TBD khi thiếu contract/policy | 12, 13 |
| v0.11 | 02/01/2027 | Draft | Bổ sung Data Contract v0.1, JSON Schema candidate v1.0.0, CSV/XLSX mapping đề xuất và AC-71..AC-75 | 7, 12, 13, Phụ lục A-B |
| v0.12 | 02/01/2027 | Draft | Review Data Contract; bổ sung CSV lossless payload mapping, semantic validation rules và AC-76..AC-77 | 7, 12, 13, Phụ lục A-B |
| v0.13 | 02/01/2027 | Draft | Đồng bộ Data Dictionary exercise_types với PD-02/SCR-30; tham chiếu Data Contract v0.2 và test vectors | 7, 13 |
| v0.14 | 02/01/2027 | Draft | Đồng bộ REQ→AC traceability rows với AC-76..AC-77 trong ma trận SRS | 13 |

### 1.2. Design System & Visual Direction

| Thuộc tính | Quy chuẩn áp dụng |
|---|---|
| Design System / UI Kit | [TBD] Chưa có thư viện hoặc Figma được xác nhận |
| Phong cách & mật độ | [PROPOSED] Productivity/admin workspace; ưu tiên dữ liệu, trạng thái job và thao tác review |
| Theme & màu | [TBD] Light/Dark và mã màu chưa chốt |
| Typography & Icon | [TBD] |
| Grid & Spacing | [TBD] |
| Ngôn ngữ hiển thị | [TBD] Tiếng Việt, tiếng Anh hoặc đa ngôn ngữ |
| Viewport ưu tiên | [PROPOSED] Desktop-first; tablet responsive. Kích thước tối thiểu cụ thể [TBD] |
| Design Mode | [PROPOSED] EXPLORE ở giai đoạn UX discovery; phải giữ App Shell và quy ước trạng thái |
| Tài nguyên | [TBD] Logo, brand guideline, Figma |

Không tự đặt mã màu, font, breakpoint hoặc thư viện UI khi chưa có Design System được duyệt.

### 1.3. App Shell & Global UI Conventions

**Khung bố cục đề xuất**
- Header: tên hệ thống, trạng thái dịch vụ/job nếu cần, thông báo, menu tài khoản.
- Sidebar: Dashboard, Documents, Processing, Exercise Review, Exports, Integrations, Settings.
- Main content: Page title, breadcrumb, nội dung module.
- Auth frame: Login / Forgot password nếu xác nhận có authentication.

**Quy ước hiển thị**
- Modal: xác nhận hành động có tác động dữ liệu, chọn nhanh hoặc cảnh báo.
- Drawer: xem chi tiết ngữ cảnh ngắn nếu không làm mất trạng thái trang danh sách.
- Full page: workflow nhiều bước, editor, cấu hình provider, cấu hình tích hợp.

**Định dạng toàn cục**
- Ngày/giờ: [TBD].
- Múi giờ: [TBD]; lưu timestamp theo UTC là [PROPOSED].
- Số và đơn vị: [TBD].
- Phân trang mặc định: [TBD].
- Ngôn ngữ và locale: [TBD].

| Hạng mục | Quy ước đề xuất |
|---|---|
| Loading | Skeleton cho trang/danh sách; progress state cho tác vụ nền |
| Empty | Nêu lý do chưa có dữ liệu và CTA hợp lệ |
| Error | Hiển thị mã tham chiếu nếu có, mô tả dễ hiểu và hành động retry an toàn |
| Toast | Dùng cho kết quả thao tác ngắn; lỗi cần xử lý phải hiển thị bền vững tại vùng liên quan |
| Form | Validate phía client để phản hồi nhanh và phía server là nguồn kiểm tra cuối |
| Bảng dữ liệu | Có trạng thái, tìm kiếm/lọc khi cần; sort và pagination [TBD] |
| Confirm dialog | Bắt buộc với xóa, hủy job, thay đổi cấu hình có ảnh hưởng hoặc phát hành dữ liệu |
| Permission UI | Ẩn hoặc disable thao tác không được phép; BE vẫn phải kiểm tra quyền |
| Session | Hành vi hết phiên, refresh token, đa tab [TBD] |
| Keyboard | Tab order chuẩn; phím tắt riêng [N/A] trong baseline đầu tiên nếu chưa có yêu cầu |

### 1.4. Thuật ngữ & quy ước ID

| Thuật ngữ | Định nghĩa |
|---|---|
| Source Document | PDF người dùng tải lên |
| Extraction | Trích xuất text/metadata từ PDF, OCR khi cần |
| Document Structure | Cấu trúc Unit/Section được nhận diện hoặc chỉnh sửa |
| Processing Job | Một lần chạy pipeline xử lý tài liệu |
| Canonical Dataset | Bộ dữ liệu bài tập chuẩn độc lập exporter |
| Exercise Draft | Bài tập do AI tạo/cấu trúc hóa, chưa duyệt |
| Review | Kiểm tra, chỉnh sửa và quyết định nội dung |
| Export Artifact | File JSON/CSV/XLSX được tạo từ dataset |
| Provider | Nhà cung cấp AI |
| Rights Record | Thông tin căn cứ quyền xử lý/phân phối tài liệu |

| Đối tượng | Format ID |
|---|---|
| Business Objective | BO-xx |
| Module | WEB-MOD-xx (SRS Web); tham chiếu BRD MOD-xx qua crosswalk |
| Screen | SCR-xx |
| Role | ROLE-xx |
| Function | FR-xx |
| Business Rule | SBR-xx (SRS Web); BR-xx dành cho business rule trong BRD |
| Message | MSG-xx |
| Component | CMP-<scr>-xx |
| API | API-xx |
| Entity | ENT-xx |
| Job | JOB-xx |
| Acceptance Criteria | AC-xx |
| Question / Decision | Q-xx / DEC-xx |

## 2. Project Overview & Scope

### 2.1. Tổng quan

PDF-to-Learning Tool là công cụ độc lập có giao diện Web, nhận PDF làm đầu vào, hỗ trợ trích xuất và cấu trúc hóa nội dung, sử dụng nhiều AI provider để tạo hoặc cấu trúc hóa bài tập, sau đó cung cấp quy trình validation/review và phân phối dữ liệu qua JSON, CSV, Excel hoặc API.

Môi trường triển khai local và server [CONFIRMED]. Nền tảng giao diện Web [CONFIRMED]. Các workflow nghiệp vụ cụ thể ngoài các quyết định đầu ra/nền tảng vẫn cần PO phê duyệt theo BRD.

### 2.2. Business Objectives

| ID | Mục tiêu | Liên kết BRD | Trạng thái |
|---|---|---|---|
| BO-01 | Giảm công sức chuyển PDF thành bài tập | BO-01 | [PROPOSED] |
| BO-02 | Chuẩn hóa cấu trúc dữ liệu bài tập | BO-02 | [PROPOSED] |
| BO-03 | Hỗ trợ nhiều cách phân phối dữ liệu | BO-03 | [CONFIRMED] định hướng JSON/CSV/XLSX/API |
| BO-04 | Cho phép kiểm soát chất lượng đầu ra | BO-04 | [PROPOSED] |

KPI và target định lượng: [TBD].

### 2.3. In Scope

- [CONFIRMED] Giao diện chính là Web Application.
- [CONFIRMED] Công cụ độc lập, không phải module nhúng trong LMS.
- [CONFIRMED] Hỗ trợ triển khai local và server.
- [CONFIRMED] Hỗ trợ nhiều AI provider.
- [CONFIRMED] Có định hướng đầu ra JSON, CSV, Excel (.xlsx), cho phép chọn một định dạng cho mỗi export request.
- [CONFIRMED] Có định hướng tích hợp hệ thống học tập qua API.
- [PROPOSED] Upload/quản lý PDF và extraction/OCR.
- [CONFIRMED] Tự động nhận diện Unit/Section candidates, sau đó cho phép người dùng kiểm tra/chỉnh sửa tên, thứ tự và phạm vi trang; lưu cấu trúc revision để processing job tham chiếu.
- [PROPOSED] AI generation/structuring, validation, human review, rights control, lịch sử xử lý.

### 2.4. Out of Scope

- [OUT OF SCOPE] Xây dựng LMS, quản lý học viên/lớp học/điểm số.
- [OUT OF SCOPE] Tự động phát hành nội dung không qua chính sách kiểm soát được phê duyệt.
- [TBD] Hỗ trợ đầu vào ngoài PDF.
- [TBD] Mobile native app; tài liệu này chỉ đặc tả Web.

### 2.5. Stakeholders

| Stakeholder | Trách nhiệm | Trạng thái |
|---|---|---|
| Product Owner | Phê duyệt scope, nghiệp vụ, quyền và acceptance | [TBD] |
| Content Operator | Cung cấp PDF và cấu hình xử lý | [PROPOSED] |
| Reviewer | Review/chỉnh sửa/phê duyệt bài tập | [PROPOSED] |
| Integration Administrator | Cấu hình AI provider và hệ thống đích | [PROPOSED] |
| Development & QA | Thiết kế, triển khai, kiểm thử theo SRS đã duyệt | [TBD] |

## 3. System Structure & Navigation Map

### 3.1. Sitemap đề xuất

```text
PDF-to-Learning Tool
├─ Authentication [TBD]
│  ├─ SCR-01 Login
│  └─ SCR-02 Forgot Password
├─ Workspace
│  ├─ SCR-03 Dashboard
│  ├─ WEB-MOD-01 Documents
│  │  ├─ SCR-10 Document List
│  │  ├─ SCR-11 Upload PDF
│  │  └─ SCR-12 Document Detail
│  ├─ WEB-MOD-02 Extraction & Structure
│  │  ├─ SCR-20 Extraction Preview
│  │  └─ SCR-21 Unit/Section Editor
│  ├─ WEB-MOD-03 Processing
│  │  ├─ SCR-30 Processing Configuration
│  │  └─ SCR-31 Job Detail
│  ├─ WEB-MOD-04 AI Providers & Generation
│  │  └─ SCR-60 AI Provider Settings
│  ├─ WEB-MOD-05 Exercise Review
│  │  ├─ SCR-40 Exercise List
│  │  └─ SCR-41 Exercise Editor/Review
│  ├─ WEB-MOD-06 Export
│  │  ├─ SCR-50 Export Center
│  │  └─ SCR-51 Export Detail
│  ├─ WEB-MOD-07 API Integration
│  │  └─ SCR-61 Learning Platform Integration
│  └─ WEB-MOD-08 Administration
│     ├─ SCR-70 Users & Roles
│     ├─ SCR-71 Processing History
│     └─ SCR-72 Rights & Usage Records
└─ System
   ├─ SCR-80 Profile & Preferences
   └─ SCR-81 403 / 404 / 500 / Session Expired
```

Toàn bộ sitemap và danh sách màn hình trên là [PROPOSED]. Login, user management và RBAC phụ thuộc quyết định Q-10.

### 3.2. Screen Registry

| Module | Screen ID | Tên màn hình | Kiểu | Route đề xuất | Quyền | Trạng thái |
|---|---|---|---|---|---|---|
| System | SCR-01 | Login | Full Page | /login | Public | [TBD] |
| System | SCR-02 | Forgot Password | Full Page | /forgot-password | Public | [TBD] |
| Workspace | SCR-03 | Dashboard | Full Page | /dashboard | Authenticated | [PROPOSED] |
| WEB-MOD-01 | SCR-10 | Document List | Full Page | /documents | ROLE-01/02/03 | [PROPOSED] |
| WEB-MOD-01 | SCR-11 | Upload PDF | Full Page/Modal | /documents/upload | ROLE-01/02 | [PROPOSED] |
| WEB-MOD-01 | SCR-12 | Document Detail | Full Page | /documents/:id | Authorized roles | [PROPOSED] |
| WEB-MOD-02 | SCR-20 | Extraction Preview | Full Page | /documents/:id/extraction | ROLE-01/02/03 | [PROPOSED] |
| WEB-MOD-02 | SCR-21 | Structure Editor | Full Page | /documents/:id/structure | ROLE-01/02 | [PROPOSED] |
| WEB-MOD-03 | SCR-30 | Processing Configuration | Full Page | /documents/:id/process | ROLE-01/02 | [PROPOSED] |
| WEB-MOD-03 | SCR-31 | Processing Job Detail | Full Page | /jobs/:id | Authorized roles | [PROPOSED] |
| WEB-MOD-05 | SCR-40 | Exercise List | Full Page | /exercises | ROLE-01/02/03 | [PROPOSED] |
| WEB-MOD-05 | SCR-41 | Exercise Editor/Review | Full Page | /exercises/:id | ROLE-01/02/03 | [PROPOSED] |
| WEB-MOD-06 | SCR-50 | Export Center | Full Page | /exports | ROLE-01/02/03 | [PROPOSED] |
| WEB-MOD-06 | SCR-51 | Export Detail | Full Page | /exports/:id | Authorized roles | [PROPOSED] |
| WEB-MOD-04 | SCR-60 | AI Provider Settings | Full Page | /settings/providers | ROLE-01/04 | [PROPOSED] |
| WEB-MOD-07 | SCR-61 | Platform Integration | Full Page | /settings/integrations | ROLE-01/04 | [PROPOSED] |
| WEB-MOD-08 | SCR-70 | Users & Roles | Full Page | /settings/users | ROLE-01 | [PROPOSED] |
| WEB-MOD-08 | SCR-71 | Processing History | Full Page | /history | ROLE-01/02/03/04 | [PROPOSED] |
| WEB-MOD-08 | SCR-72 | Rights & Usage Records | Full Page | /rights | ROLE-01/02/03 | [PROPOSED] |
| System | SCR-80 | Profile & Preferences | Full Page | /profile | Authenticated | [PROPOSED] |
| System | SCR-81 | System Error Pages | Full Page | N/A | System | [PROPOSED] |

### 3.2.1. BRD ↔ Web Module Crosswalk

SRS sử dụng mã `WEB-MOD-xx` để phân rã module theo trải nghiệm Web. Mã `MOD-xx` trong BRD là phân hệ nghiệp vụ cấp sản phẩm. Hai bộ mã có phạm vi khác nhau và không được dùng thay thế cho nhau.

| SRS Web Module | Phạm vi | BRD module được bao phủ | Ghi chú |
|---|---|---|---|
| WEB-MOD-01 | Document Intake & Management | MOD-01 | Tiếp nhận/quản lý PDF |
| WEB-MOD-02 | PDF Extraction & Document Structuring | MOD-02, MOD-03 | Gom extraction và structuring trong trải nghiệm Web |
| WEB-MOD-03 | Processing Configuration & Job Orchestration | MOD-04 | Cấu hình và điều phối job |
| WEB-MOD-04 | AI Provider Management & Exercise Generation | MOD-05, MOD-06 | Quản lý provider và tạo/cấu trúc hóa bài tập |
| WEB-MOD-05 | Validation, Exercise Review & Approval | MOD-07 | Validation/review |
| WEB-MOD-06 | Multi-format Export | MOD-08 | JSON/CSV/XLSX |
| WEB-MOD-07 | API Integration | MOD-09 | Tích hợp nền tảng học tập |
| WEB-MOD-08 | User, History & Rights Administration | MOD-10, MOD-11, MOD-12 | Ba phân hệ quản trị BRD |
| — | Cross-cutting shell / navigation | — | Không tạo module nghiệp vụ riêng |

### 3.3. High-level E2E Flow

```mermaid
flowchart TD
 A[Upload PDF] --> B[Validate file and rights metadata]
 B --> C[Extract text / OCR]
 C --> D[Identify Unit / Section]
 D --> E[Configure processing]
 E --> F[Select AI provider and generate]
 F --> G[Validate canonical dataset]
 G --> H[Human review and edit]
 H --> I{Approved?}
 I -->|No| H
 I -->|Yes| J[Check distribution permission]
 J --> K[Select JSON / CSV / XLSX / API]
 K --> L[Export or deliver]
```

Flow kế thừa BP-01 từ BRD; các cổng approval/rights là [PROPOSED], cần PO duyệt.

## 4. User Roles & Permissions (RBAC)

### 4.1. Role Catalog

| Role ID | Tên | Trách nhiệm dự kiến | Trạng thái |
|---|---|---|---|
| ROLE-01 | OWNER | Quản trị workspace, người dùng, quyền và cấu hình | [PROPOSED] |
| ROLE-02 | EDITOR | Upload, cấu hình, xử lý và chỉnh sửa exercise | [PROPOSED] |
| ROLE-03 | REVIEWER | Review, yêu cầu sửa, approve/reject | [PROPOSED] |
| ROLE-04 | INTEGRATION_ADMIN | Quản lý provider và API integration | [PROPOSED] |

[CONFIRMED — PD-05] Local deployment là single-user; server deployment yêu cầu authentication và RBAC. Role catalog và function × role matrix bên dưới vẫn [PROPOSED] cho đến khi role matrix chi tiết được đặc tả.

### 4.2. Function × Role Matrix

| Function | OWNER | EDITOR | REVIEWER | INTEGRATION_ADMIN | Trạng thái |
|---|---:|---:|---:|---:|---|
| View documents/jobs/exercises | R | C/R | R | R* | [PROPOSED] |
| Upload PDF | C/R | C/R | – | – | [PROPOSED] |
| Configure processing | C/R/U | C/R/U | – | – | [PROPOSED] |
| Edit exercises | C/R/U | C/R/U | C/R/U* | – | [PROPOSED] |
| Approve/reject | C/R/Approve | – | R/Approve | – | [PROPOSED] |
| Export approved dataset | C/R | C/R | R/C* | – | [PROPOSED] |
| Manage AI providers | C/R/U/D | – | – | C/R/U | [PROPOSED] |
| Manage LMS integration | C/R/U/D | – | – | C/R/U | [PROPOSED] |
| Manage users/roles | C/R/U/D | – | – | – | [PROPOSED] |
| Manage rights records | C/R/U | C/R/U* | R | – | [PROPOSED] |

* Phạm vi dữ liệu và quyền chính xác [TBD]. C/R/U/D = Create/Read/Update/Delete.

## 5. Web Platform Capabilities

| Hạng mục | Quy định |
|---|---|
| Browser support | [TBD] Chrome/Edge/Firefox/Safari và phiên bản tối thiểu |
| URL / Deep link | [PROPOSED] Route theo resource ID; authorization phải được kiểm tra khi mở deep link |
| Authentication/session | [CONFIRMED — PD-05] Local single-user; server authentication/RBAC. SSO/session mechanism [TBD] |
| Upload | PDF [PROPOSED]; dung lượng, số trang, số file đồng thời [TBD] |
| Export/download | JSON, CSV, XLSX [CONFIRMED] về định hướng; giới hạn kích thước và thời gian link [TBD] |
| Localization | [TBD] |
| SEO | [N/A] nếu ứng dụng nội bộ/authenticated; cần xác nhận public landing page |
| Analytics/cookies | [TBD] theo môi trường triển khai và chính sách privacy |
| Local/server mode | [CONFIRMED]; topology, OS, Docker, database, storage [TBD] |

---

# TẦNG 2: ĐẶC TẢ CHI TIẾT THEO MODULE

## 6. Module Specifications

> **Coverage note:** Bản v0.2 mới có module objectives, FR inventory và một số mô tả màn hình. Các phần User Flow, Status Lifecycle và Screen Specification đầy đủ theo cấu trúc A–F của Template v2.2 chưa hoàn tất cho toàn bộ module/màn hình. Không coi SRS này là UI-ready hoặc implementation-ready cho tới khi AUD-003 được đóng.

### 6.1. WEB-MOD-01 — Document Intake & Management

**Mục tiêu:** Tiếp nhận và quản lý PDF nguồn. [PROPOSED]  
**Actors:** ROLE-01, ROLE-02. [PROPOSED]  
**Precondition:** Người dùng được xác thực/được cấp quyền nếu hệ thống áp dụng authentication [TBD].  
**Trigger → End State:** Chọn PDF → tài liệu được lưu và có trạng thái tiếp nhận.

#### User Flow — Document Intake [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | EDITOR | Mở Upload PDF và chọn tệp | File được chọn ở client |
| 2 | System | Kiểm tra loại/signature, giới hạn file đã cấu hình và quyền thao tác | File hợp lệ hoặc lỗi validation |
| 3 | EDITOR | Bổ sung metadata tài liệu và thông tin nguồn/quyền nếu được yêu cầu | Metadata draft |
| 4 | System | Lưu file và tạo SourceDocument record | Document ID và trạng thái tiếp nhận |
| 5 | EDITOR | Mở Document Detail hoặc danh sách | Theo dõi trạng thái tài liệu |

Ngoại lệ: file không phải PDF, file hỏng/mã hóa, vượt giới hạn hoặc người dùng không có quyền. Giới hạn file và chính sách rights metadata [TBD].

#### Status Lifecycle — Source Document [PROPOSED]

| Current state | Event | Next state | Điều kiện / ghi chú |
|---|---|---|---|
| NEW | Upload accepted | UPLOADED | File đã lưu thành công |
| NEW | Validation failed | REJECTED | Không tạo processing job |
| UPLOADED | Extraction started | PROCESSING | Có job extraction |
| PROCESSING | Extraction completed | PROCESSED | Extraction hoàn tất |
| PROCESSING | Extraction failed | FAILED | Lưu lỗi theo stage |
| UPLOADED / PROCESSED | Archive requested | ARCHIVED | Policy và dependency check cho phép |
| ARCHIVED | Restore requested | UPLOADED / PROCESSED | Khả năng restore [TBD] |

State và transition là đề xuất; cần thống nhất với lifecycle job và retention policy. Màu trạng thái [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-01 | Upload PDF | Must | OWNER/EDITOR | File → validate → Document record | SBR-01, SBR-02 | SCR-11 | [PROPOSED] |
| FR-02 | Xem danh sách tài liệu | Must | Authorized roles | Filter/query → list + status | SBR-03 | SCR-10 | [PROPOSED] |
| FR-03 | Xem chi tiết tài liệu | Must | Authorized roles | Document ID → metadata/status | SBR-03 | SCR-12 | [PROPOSED] |
| FR-04 | Xóa/archieve tài liệu | Should | OWNER/EDITOR | Document ID → policy check → state update | SBR-04 | SCR-12 | [TBD] |

**Business Rules UI**
- File không hợp lệ phải bị từ chối trước khi tạo processing job.
- Trạng thái và thông tin lỗi của tài liệu phải hiển thị rõ.
- Xóa tài liệu phải đánh giá quan hệ với jobs, exercises và exports trước khi cho phép.
- Quy tắc duplicate detection, replace và retention [TBD].

#### 6.1.1. SCR-11 — Upload PDF

- **Design Mode:** EXPLORE [PROPOSED].
- **Primary Action:** Upload PDF.
- **Above the fold:** vùng chọn file; giới hạn file; trạng thái quyền sử dụng.
- **Components đề xuất:**
  - CMP-SCR11-01 File picker/dropzone — Input — PDF file — giới hạn [TBD].
  - CMP-SCR11-02 Document title — Input — tên hiển thị — default từ filename [PROPOSED].
  - CMP-SCR11-03 Source/rights declaration — Input — metadata/cam kết quyền — nội dung và tính bắt buộc [TBD].
  - CMP-SCR11-04 Upload progress — System-generated.
- **States:** Default, validating, uploading, success, failed, permission denied.
- **Responsive:** Desktop-first; mobile browser support [TBD].
- **Validation:** MIME và file signature cần được kiểm tra phía server; chỉ kiểm tra extension ở client là không đủ.

#### 6.1.2. SCR-10 — Document List

- Bộ lọc đề xuất: tên tài liệu, trạng thái, thời gian upload, người tạo.
- Cột đề xuất: tên, filename, size, uploaded at, status, latest job, actions.
- Empty state có CTA upload.
- Sorting, pagination, bulk actions [TBD].

### 6.2. WEB-MOD-02 — PDF Extraction & Document Structuring

**Mục tiêu:** Trích xuất nội dung và cấu trúc tài liệu. [PROPOSED]

#### User Flow — Extraction & Structure [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | System | Nhận document đã upload và tạo extraction task | Extraction pending |
| 2 | System | Trích xuất text/metadata; gọi OCR nếu được cấu hình và cần thiết | Extracted pages/text |
| 3 | System | Ghi nhận lỗi, confidence hoặc cảnh báo nếu engine cung cấp | Extraction result |
| 4 | EDITOR / REVIEWER | Xem preview nội dung và cảnh báo | Nội dung có thể kiểm tra |
| 5 | System | Nhận diện Unit/Section candidates | Structure draft |
| 6 | EDITOR | Chỉnh sửa thứ tự, tên hoặc phạm vi Unit/Section | Structure revision được lưu |

Ngoại lệ: không trích xuất được, OCR không khả dụng, nội dung confidence thấp hoặc không nhận diện được cấu trúc. Engine/ngôn ngữ OCR [TBD].

#### Status Lifecycle — Extraction & Structure [PROPOSED]

| Current state | Event | Next state | Điều kiện / ghi chú |
|---|---|---|---|
| PENDING | Extraction starts | EXTRACTING | Job được worker nhận |
| EXTRACTING | Text extraction succeeds | EXTRACTED | Có thể cần OCR riêng |
| EXTRACTING | Partial extraction | PARTIAL | Có trang lỗi/cảnh báo |
| EXTRACTING | Extraction fails | FAILED | Lưu lỗi stage |
| EXTRACTED / PARTIAL | Structure analysis starts | STRUCTURING | Tạo Unit/Section candidates |
| STRUCTURING | Candidates generated | NEEDS_REVIEW | Người dùng có thể kiểm tra |
| NEEDS_REVIEW | Structure saved | STRUCTURED | Revision được lưu |

Tên state là đề xuất; confidence threshold, retry và partial-success policy [TBD]. Màu trạng thái [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-05 | Trích xuất text/metadata | Must | System | PDF → parser → extracted content | SBR-05 | SCR-20 | [PROPOSED] |
| FR-06 | OCR khi cần | Must* | System | PDF pages → OCR → text + confidence | SBR-05 | SCR-20 | [PROPOSED] |
| FR-07 | Preview nội dung trích xuất | Must | EDITOR/REVIEWER | extracted content → preview | SBR-06 | SCR-20 | [PROPOSED] |
| FR-08 | Tự động nhận diện Unit/Section candidates | Must | System | extracted content → structure candidates | SBR-07 | SCR-21 | [CONFIRMED] workflow direction; detection details proposed/TBD |
| FR-09 | Người dùng kiểm tra/chỉnh sửa tên, thứ tự và phạm vi Unit/Section; lưu structure revision | Must | EDITOR | structure candidates → review/correct → saved structure revision | SBR-07 | SCR-21 | [CONFIRMED] workflow direction; detailed validation TBD |

* OCR languages, scanned PDF support and OCR engine [TBD].

**Rules**
- Giữ liên kết trang/đoạn nguồn nếu extractor cung cấp được.
- Nội dung confidence thấp cần được đánh dấu để người dùng kiểm tra [PROPOSED].
- Không được coi cấu trúc Unit/Section AI nhận diện là chính xác tuyệt đối.
- Hành vi PDF mã hóa, password-protected, mixed text/image, rotated pages [TBD].

### 6.3. WEB-MOD-03 — Processing Configuration & Job Orchestration

#### User Flow — Processing Configuration & Job Orchestration [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | EDITOR | Chọn document và toàn tài liệu hoặc Unit/Section | Processing scope |
| 2 | EDITOR | Cấu hình language, exercise type, count, difficulty và provider | Processing configuration draft |
| 3 | System | Validate scope và config | Validation result |
| 4 | EDITOR | Xác nhận chạy xử lý | Create-job request |
| 5 | System | Tạo job identity và đưa job vào queue | Job ID |
| 6 | System | Cập nhật stage/status theo tiến trình thực tế | Job detail cập nhật |
| 7 | OWNER / EDITOR | Retry hoặc cancel nếu state cho phép | Job state transition |

Ngoại lệ: config không hợp lệ, scope không còn tồn tại, provider unavailable, worker failure hoặc job không cho retry/cancel.

#### Status Lifecycle — Processing Job [PROPOSED]

| Current state | Event | Next state |
|---|---|---|
| UPLOADED | Extraction starts | EXTRACTING |
| EXTRACTING | Extraction succeeds | EXTRACTED |
| EXTRACTED | Structure starts | STRUCTURING |
| STRUCTURING | Structure ready | READY_FOR_AI |
| READY_FOR_AI | Generation starts | PROCESSING |
| PROCESSING | Generation completes | VALIDATING |
| VALIDATING | Validation complete | NEEDS_REVIEW |
| NEEDS_REVIEW | Approval recorded | APPROVED |
| APPROVED | Export/delivery completed | EXPORTED |
| Any eligible state | Unrecoverable error | FAILED |
| Any cancellable state | User cancels | CANCELLED |
| Before distribution | Rights policy blocks action | BLOCKED_RIGHTS |
| NEEDS_REVIEW | Reviewer rejects | REJECTED |

Transition conditions, retryable stages, partial success and whether approval is mandatory remain [TBD]/[PROPOSED]. Status colors [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-10 | Chọn phạm vi xử lý | Must | EDITOR | Whole document / Unit / Section → scope | SBR-08 | SCR-30 | [PROPOSED] |
| FR-11 | Cấu hình bài tập | Must | EDITOR | language/type/count/difficulty → config | SBR-09 | SCR-30 | [PROPOSED] |
| FR-12 | Khởi chạy processing job | Must | EDITOR | config + source → job | SBR-10 | SCR-30 | [PROPOSED] |
| FR-13 | Theo dõi job | Must | Authorized roles | job ID → status/progress/log summary | SBR-11 | SCR-31 | [PROPOSED] |
| FR-14 | Retry/cancel job | Should | OWNER/EDITOR | job ID → eligibility check → state | SBR-12 | SCR-31 | [PROPOSED] |

**Processing states đề xuất:** UPLOADED, EXTRACTING, EXTRACTED, STRUCTURING, READY_FOR_AI, PROCESSING, VALIDATING, NEEDS_REVIEW, APPROVED, EXPORTED; exceptional: FAILED, CANCELLED, BLOCKED_RIGHTS, REJECTED. Đây là state proposal kế thừa BRD; transition table chi tiết [TBD].

### 6.4. WEB-MOD-04 — AI Provider Management & Exercise Generation

#### User Flow — AI Provider & Generation [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | OWNER / INTEGRATION_ADMIN | Chọn provider và nhập cấu hình/secret | Provider config draft |
| 2 | System | Validate cấu hình bằng cơ chế an toàn | Validation result |
| 3 | OWNER / INTEGRATION_ADMIN | Kích hoạt hoặc vô hiệu hóa provider | Provider availability |
| 4 | EDITOR | Chọn provider/model được phép dùng cho job | Job provider selection |
| 5 | System | Gửi nội dung và generation config tới provider | AI response |
| 6 | System | Validate response envelope và lưu execution metadata | Exercise draft + execution record |

Ngoại lệ: credentials sai, provider timeout/quota, model không hỗ trợ, response lỗi schema. Danh sách provider/model và fallback policy [TBD].

#### Status Lifecycle — Provider & AI Execution [PROPOSED]

| Entity | Current state | Event | Next state |
|---|---|---|---|
| ProviderConfig | DRAFT | Configuration validated | ACTIVE |
| ProviderConfig | ACTIVE | Admin disables | DISABLED |
| ProviderConfig | DRAFT / ACTIVE | Validation or health check fails | ERROR |
| AIExecution | PENDING | Provider request starts | RUNNING |
| AIExecution | RUNNING | Valid response received | SUCCEEDED |
| AIExecution | RUNNING | Timeout/quota/provider error | FAILED |
| AIExecution | PENDING / RUNNING | Cancellation accepted | CANCELLED |

Secret lifecycle, health-check behavior, provider fallback and state colors [TBD]. Provider state transitions are proposals, not confirmed behavior.

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-15 | Quản lý provider config tập trung | Must | OWNER/INTEGRATION_ADMIN | provider/model/secret → validate/save | SBR-13 | SCR-60 | [CONFIRMED] admin-managed; detailed permissions TBD |
| FR-16 | Chọn provider/model đã enable cho job | Must | EDITOR | available enabled provider/model → selected config | SBR-13 | SCR-30 | [CONFIRMED] selection policy; catalogue TBD |
| FR-17 | Xử lý exercise theo hai mode: generate mới hoặc extract/restructure từ PDF | Must | System | source + selected mode + config + provider → draft dataset | SBR-14 | SCR-31 | [CONFIRMED] hai mode; chi tiết pipeline TBD |
| FR-18 | Ghi nhận AI execution metadata | Should | System | provider/model/prompt version/usage → execution record | SBR-15 | SCR-31/SCR-71 | [PROPOSED] |

**Multi-provider:** Hỗ trợ nhiều provider là [CONFIRMED] ở mức định hướng. Danh sách provider/model, fallback strategy, prompt editor, temperature/token parameters, chi phí và quota [TBD].

**Processing modes [CONFIRMED — PD-03]:** Mỗi processing job chọn một trong hai mode: (1) `generate_new` — tạo bài tập mới từ nội dung nguồn; hoặc (2) `extract_restructure` — trích xuất và chuẩn hóa/tái cấu trúc bài tập đã có trong PDF. Không mặc định trộn hai mode trong cùng một job. Provenance label/field, prompt riêng, validation theo mode và quy tắc xử lý trường hợp PDF có cả hai dạng nội dung vẫn [TBD]/[PROPOSED].

**Exercise types:** [CONFIRMED] MVP core types: `multiple_choice`, `fill_in_the_blank`, `matching`, `word_formation`. [CONFIRMED] Product direction requires extensibility for other exercise types found in source PDFs. [TBD] Extension mechanism, custom type schema, validation rules, UI configuration, and JSON/CSV/XLSX/API mapping for additional types. Do not silently map an unknown type to one of the four core types.

### 6.5. WEB-MOD-05 — Validation, Exercise Review & Approval

#### User Flow — Validation & Exercise Review [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | System | Validate canonical dataset theo schema và reference rules | Validation report |
| 2 | EDITOR / REVIEWER | Xem danh sách exercise, filter theo Unit/type/status | Exercise list |
| 3 | EDITOR / REVIEWER* | Mở exercise và xem nội dung, answer, explanation, source reference | Exercise detail |
| 4 | EDITOR / REVIEWER* | Chỉnh sửa nội dung nếu có quyền | New revision |
| 5 | REVIEWER* | Approve, reject hoặc request changes | Review record |
| 6 | System | Cập nhật revision/dataset status và audit trail | Review outcome |

* Vai trò được phép sửa/duyệt và separation of duties [TBD]. [CONFIRMED — PD-04] Draft export chỉ dùng nội bộ và phải gắn nhãn; API/public distribution yêu cầu approval và rights policy đạt yêu cầu.

#### Status Lifecycle — Exercise / Review [PROPOSED]

| Current state | Event | Next state | Ghi chú |
|---|---|---|---|
| DRAFT | Validation passes | NEEDS_REVIEW | Schema hợp lệ, chưa đồng nghĩa nội dung đúng |
| DRAFT | Validation fails | VALIDATION_FAILED | Có lỗi cấu trúc |
| VALIDATION_FAILED | User fixes data and saves | DRAFT | Chạy validate lại |
| NEEDS_REVIEW | Reviewer requests changes | REVISION_REQUESTED | Gắn review record |
| REVISION_REQUESTED | Editor submits revision | NEEDS_REVIEW | Revision mới chờ review |
| NEEDS_REVIEW | Reviewer approves | APPROVED | Approval policy [TBD] |
| NEEDS_REVIEW | Reviewer rejects | REJECTED | Có lý do/record |

State names, edit permission, self-approval and approval requirements are [PROPOSED]/[TBD]. Status colors [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-19 | Validate canonical schema | Must | System | draft → schema validation → result | SBR-16 | SCR-40 | [PROPOSED] |
| FR-20 | Xem danh sách exercise | Must | Authorized roles | filters → exercise list | SBR-17 | SCR-40 | [PROPOSED] |
| FR-21 | Xem/chỉnh sửa exercise | Must | EDITOR/REVIEWER* | exercise → edit → new revision | SBR-18 | SCR-41 | [PROPOSED] |
| FR-22 | Approve/reject/request changes | Must | REVIEWER* | review decision → state transition | SBR-19 | SCR-41 | [PROPOSED] |

* Quyền review/approval và separation of duties [TBD]. Approval gate chưa được PO duyệt.

**Validation proposal**
- Kiểm tra field bắt buộc, type, enum, cấu trúc option/answer, reference.
- Kiểm tra ID uniqueness trong phạm vi exercise/dataset; page range không đảo; source/Unit references khớp document và saved structure revision.
- Với fill-in-the-blank, kiểm tra placeholder trong text_template khớp blank declarations và answer references.
- Với multiple-choice/matching/word-formation, kiểm tra answer references resolve tới content items tương ứng; answer status `provided` yêu cầu payload type-specific đủ dữ liệu.
- Tách lỗi schema (blocker) khỏi warning chất lượng nội dung. Matching cardinality, answer normalization và các policy chuyên môn vẫn TBD theo DC-03..05.
- Không khẳng định validation tự động chứng minh câu hỏi/đáp án đúng về mặt học thuật.

### 6.6. WEB-MOD-06 — Multi-format Export

#### User Flow — Multi-format Export [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | Authorized user | Chọn dataset và scope cần export | Export scope |
| 2 | User | Chọn đúng một format: JSON, CSV hoặc XLSX | Export request |
| 3 | System | Kiểm tra quyền, dataset state và rights policy nếu được áp dụng | Request accepted/blocked |
| 4 | System | Serialize canonical dataset theo contract của format | Export artifact |
| 5 | User | Xem kết quả và tải artifact nếu có quyền | Download |
| 6 | System | Lưu export history và trạng thái artifact | Export record |

Ngoại lệ: format mapping chưa hỗ trợ, dataset invalid, policy block, export worker lỗi hoặc artifact hết hạn.

#### Status Lifecycle — Export [PROPOSED]

| Current state | Event | Next state |
|---|---|---|
| REQUESTED | Export worker starts | GENERATING |
| GENERATING | File generated and validated | READY |
| GENERATING | Generation fails | FAILED |
| READY | Retention/expiry reached | EXPIRED |
| READY | Admin/security revokes artifact | REVOKED |

[CONFIRMED — PD-10] Một export request chọn đúng một format trong initial scope. Draft artifact chỉ được dùng nội bộ và phải gắn nhãn; API/public distribution cần approval và rights gate theo PD-04/PD-12. Artifact retention và download authorization [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-23 | Chọn dataset/Unit cần export | Must | EDITOR/OWNER | selection → export scope | SBR-20 | SCR-50 | [PROPOSED] |
| FR-24 | Chọn định dạng export | Must | User with permission | JSON/CSV/XLSX → export request | SBR-21 | SCR-50 | [CONFIRMED] chọn một format cho mỗi export request |
| FR-25 | Tạo JSON | Must | System | canonical dataset → JSON artifact | SBR-22 | SCR-50 | [CONFIRMED] format; schema TBD |
| FR-26 | Tạo CSV | Must | System | canonical dataset → CSV artifact | SBR-23 | SCR-50 | [CONFIRMED] format; mapping TBD |
| FR-27 | Tạo Excel XLSX | Must | System | canonical dataset → workbook | SBR-24 | SCR-50 | [CONFIRMED] format; layout TBD |
| FR-28 | Download export artifact theo quyền và draft/internal label | Must | Authorized user | artifact → authorized download | SBR-25 | SCR-51 | [CONFIRMED] internal draft restriction; authorization detail TBD |
| FR-29 | Xem lịch sử export | Should | Authorized user | export records → list/detail | SBR-26 | SCR-51 | [PROPOSED] |

**Exporter contract**
- [CONFIRMED — PD-07] Tool sở hữu canonical exercise schema có version, độc lập với export targets. Exporter không được tự ý sửa dữ liệu nguồn.
- [CONFIRMED — PD-08] CSV ưu tiên normalized multi-file package; nếu consumer không nhận package thì dùng một CSV với complex fields serialized as JSON strings. Column/package contract [TBD].
- [CONFIRMED — PD-09] XLSX dùng Exercises + Options + MatchingPairs + Metadata sheets liên kết bằng exercise_id. Columns, formatting, formula injection handling, cell length và large workbook behavior [TBD].
- [CONFIRMED — PD-10] Một format cho mỗi export request trong initial scope.

### 6.7. WEB-MOD-07 — API Integration

#### User Flow — API Integration [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | OWNER / INTEGRATION_ADMIN | Khai báo hệ thống đích, endpoint và auth config | Integration draft |
| 2 | System | Validate config/connection theo contract đã cung cấp | Connection result |
| 3 | Authorized user | Chọn dataset đủ điều kiện và yêu cầu gửi | Delivery request |
| 4 | System | Map canonical dataset sang target payload và gửi request | Delivery response |
| 5 | System | Ghi nhận request ID, trạng thái và response summary | Delivery record |
| 6 | User | Theo dõi trạng thái delivery | Delivery result |

Ngoại lệ: chưa có target contract, credentials sai, timeout, rate limit, payload mapping lỗi hoặc duplicate request. Không đặc tả endpoint/auth cụ thể khi chưa có tài liệu hệ thống đích.

#### Status Lifecycle — API Delivery [PROPOSED]

| Current state | Event | Next state |
|---|---|---|
| DRAFT | Integration config validated | ACTIVE |
| PENDING | Delivery worker starts | SENDING |
| SENDING | Target accepts request | ACCEPTED |
| SENDING | Temporary error and retry allowed | RETRYING |
| RETRYING | Retry starts | SENDING |
| SENDING / RETRYING | Permanent error or retry exhausted | FAILED |

Target-specific asynchronous callback, idempotency, retry policy and accepted-vs-completed semantics [TBD]. Status colors [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-30 | Cấu hình hệ thống đích | Should | OWNER/INTEGRATION_ADMIN | endpoint/auth/config → save | SBR-27 | SCR-61 | [PROPOSED] |
| FR-31 | Gửi dataset qua API | Should | Authorized user/system | approved/eligible dataset → delivery | SBR-28 | SCR-51 | [CONFIRMED] direction; contract TBD |
| FR-32 | Theo dõi delivery result | Should | Authorized user | request ID → status/response summary | SBR-29 | SCR-51 | [PROPOSED] |

Endpoint, method, authentication, payload, retry, idempotency, rate limit, sandbox and error mapping are all [TBD]. Không tạo endpoint giả định như thể đã tồn tại.

### 6.8. WEB-MOD-08 — User, History & Rights Administration

#### User Flow — User, History & Rights Administration [PROPOSED]

| Step | Actor | Action / System behavior | Result |
|---|---|---|---|
| 1 | OWNER | Mở khu vực quản lý user/role nếu user management được bật | User/role list |
| 2 | OWNER | Tạo/cập nhật/vô hiệu hóa quyền truy cập theo policy | Access change + audit event |
| 3 | Authorized user | Tìm kiếm và xem processing/audit history | History result |
| 4 | OWNER / EDITOR | Ghi nhận nguồn, căn cứ và phạm vi quyền sử dụng PDF | Rights record |
| 5 | System | Đánh giá rights record theo policy đã được PO/chủ sở hữu nội dung duyệt | Allow / block / needs decision |
| 6 | Authorized user | Xem lý do và xử lý metadata/evidence còn thiếu | Rights record revision |

[CONFIRMED — PD-05] Local single-user; server authentication/RBAC. [CONFIRMED — PD-12] Uploader records source, permission basis and evidence; designated owner/reviewer approves distribution. Authority assignment, acceptable evidence standard and detailed policy rules [TBD].

#### Status Lifecycle — Administration Records [PROPOSED]

- User lifecycle: [TBD] vì authentication và user model chưa được quyết định.
- Rights lifecycle: [TBD] vì taxonomy và policy phân phối cần PO/chủ sở hữu nội dung/pháp lý phê duyệt.
- AuditEvent: đề xuất append-only record; không đề xuất thao tác sửa/xóa trực tiếp. Retention và tamper protection [TBD].
- Màu trạng thái và quyền override [TBD].

| FR ID | Chức năng | Priority | Actor | Input → Xử lý → Output | Rule | Screen | Trạng thái |
|---|---|---|---|---|---|---|---|
| FR-33 | Quản lý user/role | Should | OWNER | user/role → access control | SBR-30 | SCR-70 | [PROPOSED] |
| FR-34 | Xem processing history | Should | Authorized roles | filters → audit/job history | SBR-31 | SCR-71 | [PROPOSED] |
| FR-35 | Ghi nhận source/permission basis/evidence và gửi review | Must* | EDITOR/OWNER | source/permission/evidence → rights record | SBR-32 | SCR-72 | [CONFIRMED] workflow direction; approver/evidence standard TBD |
| FR-36 | Kiểm tra rights và approval trước distribution | Must* | System | rights record + approval + target action → allow/block | SBR-33 | SCR-50/SCR-61 | [CONFIRMED] gate direction; detailed policy TBD |

* [CONFIRMED — PD-12] Hệ thống ghi nhận source, permission basis và evidence; designated owner/reviewer duyệt distribution. Người dùng tự khai không tự động chứng minh quyền hợp pháp. Vai trò approver và evidence standard [TBD].

---

## 6.9. Screen Specification Annex (Template 6.5.x A–F)

Detailed A–F specifications for priority screens are maintained in the companion document [SRS-WEB-SCREEN-SPECS.md](./SRS-WEB-SCREEN-SPECS.md). The annex covers all 21 registered screens; detailed A–F content is in the annex.

All 21 registered screens now have A–F coverage. Several screen behaviors intentionally remain [TBD] because authentication, RBAC, localization and other PO decisions are unresolved. A–F coverage does not imply PO approval or implementation readiness.

# TẦNG 3: ĐẶC TẢ KỸ THUẬT SÂU

## 7. Data Specification

### 7.1. Entity & Relationships

| Entity ID | Entity | Mô tả | Quan hệ | Lifecycle | Trạng thái |
|---|---|---|---|---|---|
| ENT-01 | User | Tài khoản người dùng | 1-N với audit records | [TBD] | [PROPOSED] |
| ENT-02 | Role / Permission | Vai trò và quyền | N-N với User | [TBD] | [PROPOSED] |
| ENT-03 | SourceDocument | PDF nguồn và metadata | 1-N với ProcessingJob | [TBD] | [PROPOSED] |
| ENT-04 | ExtractedContent | Text/pages/metadata trích xuất | N-1 với SourceDocument | [TBD] | [PROPOSED] |
| ENT-05 | DocumentUnit | Unit/Section hierarchy | N-1 với SourceDocument; self hierarchy | [TBD] | [PROPOSED] |
| ENT-06 | ProcessingConfig | Cấu hình lần chạy | 1-N với ProcessingJob | [TBD] | [PROPOSED] |
| ENT-07 | ProcessingJob | Một lần thực thi pipeline | N-1 Document; 1-N JobStage | [TBD] | [PROPOSED] |
| ENT-08 | JobStage / ExecutionLog | Trạng thái từng công đoạn | N-1 ProcessingJob | [TBD] | [PROPOSED] |
| ENT-09 | ProviderConfig | Cấu hình provider/model | 1-N AIExecution | [TBD] | [PROPOSED] |
| ENT-10 | AIExecution | Metadata một lần gọi AI | N-1 Job | [TBD] | [PROPOSED] |
| ENT-11 | ExerciseDataset | Phiên bản dataset chuẩn | 1-N Exercise | [TBD] | [PROPOSED] |
| ENT-12 | Exercise | Câu hỏi/bài tập | N-1 Dataset; N-1 Unit | [TBD] | [PROPOSED] |
| ENT-13 | ExerciseRevision | Lịch sử chỉnh sửa | N-1 Exercise | [TBD] | [PROPOSED] |
| ENT-14 | ReviewRecord | Quyết định review | N-1 Dataset/revision | [TBD] | [PROPOSED] |
| ENT-15 | ExportRecord | Một lần export | N-1 Dataset | [TBD] | [PROPOSED] |
| ENT-16 | ExportArtifact | File được sinh ra | N-1 ExportRecord | [TBD] | [PROPOSED] |
| ENT-17 | IntegrationConfig | Hệ thống đích | 1-N DeliveryRecord | [TBD] | [PROPOSED] |
| ENT-18 | DeliveryRecord | Một lần gửi API | N-1 Dataset/Integration | [TBD] | [PROPOSED] |
| ENT-19 | RightsRecord | Căn cứ quyền sử dụng | N-1 SourceDocument | [TBD] | [PROPOSED] |
| ENT-20 | AuditEvent | Nhật ký thao tác | N-1 actor/resource | [TBD] | [PROPOSED] |

**Quan hệ logic tổng quát:** SourceDocument → ProcessingJob → ExerciseDataset → Exercise → ReviewRecord → ExportRecord/DeliveryRecord. Có thể có nhiều job/dataset revision trên cùng tài liệu. Cơ chế versioning và immutable snapshot [TBD].

### 7.2. Data Dictionary (baseline)

| Screen/CMP | Field | Entity | Type | Required | Validation / Status |
|---|---|---|---|---|---|
| SCR-11/CMP-SCR11-01 | source_file | SourceDocument | binary/PDF | Yes | PDF signature, size/page limits [TBD] |
| SCR-11/CMP-SCR11-02 | display_name | SourceDocument | string | [PROPOSED] | max length [TBD] |
| SCR-30 | scope_type | ProcessingConfig | enum | Yes | WHOLE_DOCUMENT / SELECTED_UNITS [PROPOSED] |
| SCR-30 | selected_unit_ids | ProcessingConfig | array<id> | Conditional | Must belong to selected document [PROPOSED] |
| SCR-30 | output_language | ProcessingConfig | string/enum | [TBD] | Supported language list [TBD] |
| SCR-30 | exercise_types | ProcessingConfig | array<type identifier> | Yes | Core: multiple_choice, fill_in_the_blank, matching, word_formation; additional source-PDF types use extensible type identifiers (mechanism TBD) [CONFIRMED scope direction] |
| SCR-30 | question_count | ProcessingConfig | integer | [TBD] | Min/max [TBD] |
| SCR-30 | difficulty | ProcessingConfig | enum | [TBD] | Difficulty scale [TBD] |
| SCR-30 | provider_id/model_id | ProcessingConfig | reference | Yes if AI run | Must reference active provider/model |
| SCR-41 | question_text | Exercise | string | Yes | max length [TBD] |
| SCR-41 | answer_payload | Exercise | JSON | Conditional | Type-specific validation |
| SCR-50 | export_format | ExportRecord | enum | Yes | JSON / CSV / XLSX [CONFIRMED] (chọn một format/request) |
| SCR-72 | rights_status | RightsRecord | enum | [TBD] | Values and policy [TBD] |

Dictionary này là baseline sơ bộ, chưa thay thế schema chi tiết. Quy tắc dữ liệu chính thức phải được thống nhất trong Data Contract.

### 7.3. Canonical Data Contract Reference

Canonical exercise dataset and JSON/CSV/XLSX mapping are specified in [DATA-CONTRACT.md](./DATA-CONTRACT.md) v0.2. The candidate JSON Schema is [schemas/exercise-dataset.schema.json](../schemas/exercise-dataset.schema.json) v1.0.0. Both are **PROPOSED**, not approved. The review record is [DATA-CONTRACT-REVIEW.md](./DATA-CONTRACT-REVIEW.md); positive/negative validation vectors are in [DATA-CONTRACT-TEST-VECTORS.md](./DATA-CONTRACT-TEST-VECTORS.md) and have not been executed. The schema validates structural shape; semantic checks such as unique IDs, references, placeholder matching and answer-key consistency require additional validation rules. The contract does not define an LMS/API payload because PD-11 remains blocked on external input.

| Contract area | Current baseline | Status |
|---|---|---|
| Canonical envelope and exercise record | Versioned dataset + stable exercise IDs + provenance | [PROPOSED] |
| Core type payloads | Four distinct type-specific structures | [CONFIRMED] core type list; payload fields [PROPOSED] |
| Extensible exercise type | Preserve unknown type and opaque payload; registry required for strict support | [CONFIRMED] extensibility direction; mechanism [PROPOSED] |
| CSV package/fallback | Normalized multi-file package; JSON-in-cell fallback | [CONFIRMED] direction; file/column mapping [PROPOSED] |
| XLSX | Four confirmed sheets, joined by exercise_id | [CONFIRMED] sheets; column mapping [PROPOSED] |

### 7.4. Master Data / Enum / Seed Data

| Danh mục | Giá trị đề xuất | Ai quản lý | Trạng thái |
|---|---|---|---|
| ExportFormat | JSON, CSV, XLSX | System | [CONFIRMED] |
| JobStatus | UPLOADED, EXTRACTING, EXTRACTED, STRUCTURING, READY_FOR_AI, PROCESSING, VALIDATING, NEEDS_REVIEW, APPROVED, EXPORTED, FAILED, CANCELLED, BLOCKED_RIGHTS, REJECTED | System | [PROPOSED] |
| ExerciseType | Core: multiple_choice, fill_in_the_blank, matching, word_formation; extensible for additional source-PDF types | PO/Admin | Core + extensibility direction [CONFIRMED]; extension schema TBD |
| Difficulty | [TBD] | PO/Admin | [TBD] |
| Provider | [TBD list] | Integration Admin | [TBD] |
| ReviewDecision | APPROVED, REJECTED, REVISION_REQUESTED | System | [PROPOSED] |

## 8. Business Rules & Messages

> **ID namespace:** Các rule chi tiết trong SRS dùng mã `SBR-xx`. Mã `BR-xx` được giữ cho business rules cấp BRD. Không tái sử dụng cùng một ID cho hai nội dung khác nhau.

### 8.1. Business Rules (Full Logic)

| Rule ID | Nội dung | Trigger | Xử lý | Message | Ngoại lệ | Trạng thái |
|---|---|---|---|---|---|---|
| SBR-01 | Chỉ tiếp nhận loại file được cho phép | Upload | Validate file signature/type | MSG-01 | PDF parser unsupported | [PROPOSED] |
| SBR-02 | Không khởi chạy job nếu file chưa upload thành công | Start processing | BE verifies document state | MSG-02 | Retry upload | [PROPOSED] |
| SBR-03 | Chỉ người có quyền mới xem/thao tác resource | Every request | FE guard + BE authorization | MSG-03 | Admin recovery path [TBD] | [PROPOSED] |
| SBR-04 | Không xóa dữ liệu đang được tham chiếu mà không xử lý dependency | Delete/archive | Dependency check | MSG-04 | Retention policy [TBD] | [PROPOSED] |
| SBR-05 | Extraction failure phải được ghi nhận theo stage | Extraction | Persist error and stage state | MSG-05 | Retry policy [TBD] | [PROPOSED] |
| SBR-06 | Low-confidence extraction cần được nhận diện | Preview/structuring | Show confidence/warning if available | MSG-06 | Confidence unavailable | [PROPOSED] |
| SBR-07 | Unit/Section có thể cần user correction | Structure review | Save structure revision | MSG-07 | No structure found | [PROPOSED] |
| SBR-08 | Job chỉ xử lý phạm vi đã chọn | Start job | Validate selected scope belongs to document | MSG-08 | Empty selection | [PROPOSED] |
| SBR-09 | Cấu hình bắt buộc phải hợp lệ trước khi chạy | Start job | Validate config | MSG-09 | Unsupported exercise type | [PROPOSED] |
| SBR-10 | Mỗi lần chạy có job identity riêng | Start job | Create job record | MSG-10 | Duplicate client submission [TBD] | [PROPOSED] |
| SBR-11 | Job status phản ánh stage thực tế, không giả lập phần trăm nếu không đo được | Job progress | Persist stage/status | MSG-11 | Long-running stage | [PROPOSED] |
| SBR-12 | Retry/cancel chỉ áp dụng khi state cho phép | Retry/cancel | State transition validation | MSG-12 | Provider still running [TBD] | [PROPOSED] |
| SBR-13 | Provider secrets không được trả về browser | Save/view provider | Secret storage server-side; masked read | MSG-13 | Secret rotation | [PROPOSED] |
| SBR-14 | AI output là draft cho tới khi policy approval được xác nhận | Generation complete | Persist draft state | MSG-14 | Export draft policy [TBD] | [PROPOSED] |
| SBR-15 | Lưu metadata cần thiết để truy vết AI execution | AI call | Record provider/model/config version/usage if available | MSG-15 | Provider lacks usage metrics | [PROPOSED] |
| SBR-16 | Dataset phải qua structural validation trước trạng thái eligible | Validate | Schema and referential checks | MSG-16 | Manual override policy [TBD] | [PROPOSED] |
| SBR-17 | Exercise list chỉ hiển thị resource user được phép truy cập | List | Apply authorization/data scope | MSG-03 | Single-user mode [TBD] | [PROPOSED] |
| SBR-18 | Chỉnh sửa exercise phải tạo revision hoặc lưu audit trail | Save edit | Persist version/history | MSG-17 | Draft autosave [TBD] | [PROPOSED] |
| SBR-19 | Approval decision phải có actor/time/version | Approve/reject | Persist immutable review record | MSG-18 | Self-approval policy [TBD] | [PROPOSED] |
| SBR-20 | Export chỉ lấy đúng dataset/scope user chọn | Export | Resolve immutable dataset snapshot | MSG-19 | Partial export [TBD] | [PROPOSED] |
| SBR-21 | Người dùng có thể chọn JSON, CSV hoặc XLSX | Export setup | Validate selected format | MSG-20 | Multi-select export [TBD] | [CONFIRMED] format choice; multiple simultaneous formats TBD |
| SBR-22 | JSON exporter tuân theo canonical schema đã duyệt | JSON export | Serialize canonical dataset | MSG-21 | Schema version compatibility [TBD] | [PROPOSED] |
| SBR-23 | CSV exporter phải có mapping rõ cho field phức hợp | CSV export | Apply approved column mapping | MSG-22 | Nested data mapping TBD | [PROPOSED] |
| SBR-24 | XLSX exporter phải có workbook layout được duyệt | XLSX export | Apply approved sheet/column layout | MSG-23 | Sheet layout TBD | [PROPOSED] |
| SBR-25 | Download phải kiểm tra quyền và thời hạn artifact | Download | Signed/authorized download [TBD] | MSG-24 | Expired artifact | [PROPOSED] |
| SBR-26 | Export history phải truy được actor, dataset, format và kết quả | Export complete | Persist export record | MSG-25 | Retention TBD | [PROPOSED] |
| SBR-27 | Integration credentials được bảo vệ và không hiển thị lại dạng plaintext | Save/view integration | Server-side secret storage | MSG-13 | Secret rotation | [PROPOSED] |
| SBR-28 | API delivery tuân theo contract đã thống nhất | Send to LMS | Validate payload/auth/idempotency | MSG-26 | Contract not defined | [TBD] |
| SBR-29 | Delivery result phải phân biệt success, failure, pending | Delivery callback/response | Persist delivery status | MSG-27 | Async callback TBD | [PROPOSED] |
| SBR-30 | User/role changes phải được authorization và audit | Admin action | Verify owner/admin policy | MSG-03 | RBAC model TBD | [PROPOSED] |
| SBR-31 | Processing history phải có khả năng truy vết stage và lỗi | History view | Query job/audit events | MSG-28 | Log retention TBD | [PROPOSED] |
| SBR-32 | Rights metadata phải được lưu theo tài liệu và evidence policy | Rights update | Persist rights record | MSG-29 | Evidence standard TBD | [PROPOSED] |
| SBR-33 | Distribution action phải áp dụng rights policy đã được PO/pháp lý duyệt | Export/API | Rights gate | MSG-30 | Internal use policy TBD | [PROPOSED] |

### 8.2. Message Catalog

Nội dung dưới đây là bản nháp, cần UX/content review.

| MSG ID | Type | Nội dung đề xuất | Dùng tại |
|---|---|---|---|
| MSG-01 | Error | Chỉ hỗ trợ tệp PDF hợp lệ. | SCR-11 |
| MSG-02 | Error | Tài liệu chưa sẵn sàng để xử lý. | SCR-30 |
| MSG-03 | Error | Bạn không có quyền thực hiện thao tác này. | Global |
| MSG-04 | Warning | Tài liệu đang được sử dụng bởi dữ liệu khác. | SCR-12 |
| MSG-05 | Error | Không thể trích xuất nội dung từ tài liệu. | SCR-20 |
| MSG-06 | Warning | Một phần nội dung có độ tin cậy thấp, vui lòng kiểm tra. | SCR-20 |
| MSG-07 | Info | Cấu trúc tài liệu đã được cập nhật. | SCR-21 |
| MSG-08 | Error | Phạm vi xử lý không hợp lệ hoặc không còn tồn tại. | SCR-30 |
| MSG-09 | Error | Vui lòng kiểm tra cấu hình xử lý. | SCR-30 |
| MSG-10 | Success | Đã tạo processing job. | SCR-30 |
| MSG-11 | Info | Tác vụ đang được xử lý. | SCR-31 |
| MSG-12 | Warning | Không thể retry hoặc hủy ở trạng thái hiện tại. | SCR-31 |
| MSG-13 | Error | Không thể lưu cấu hình kết nối. Hãy kiểm tra thông tin và thử lại. | SCR-60/SCR-61 |
| MSG-14 | Info | Kết quả AI đã sẵn sàng để kiểm tra. | SCR-40 |
| MSG-15 | Warning | Không thể ghi nhận đầy đủ metadata từ provider. | SCR-71 |
| MSG-16 | Error | Dữ liệu chưa đạt yêu cầu cấu trúc. | SCR-40 |
| MSG-17 | Success | Đã lưu thay đổi. | SCR-41 |
| MSG-18 | Success | Đã ghi nhận quyết định review. | SCR-41 |
| MSG-19 | Error | Dataset hoặc phạm vi export không hợp lệ. | SCR-50 |
| MSG-20 | Error | Vui lòng chọn định dạng đầu ra. | SCR-50 |
| MSG-21 | Error | Không thể tạo file JSON. | SCR-50 |
| MSG-22 | Error | Không thể ánh xạ một hoặc nhiều trường sang CSV. | SCR-50 |
| MSG-23 | Error | Không thể tạo workbook Excel. | SCR-50 |
| MSG-24 | Error | File export không còn khả dụng hoặc bạn không có quyền tải. | SCR-51 |
| MSG-25 | Success | Đã tạo file export. | SCR-51 |
| MSG-26 | Error | Không thể gửi dữ liệu tới hệ thống đích. | SCR-51 |
| MSG-27 | Info | Đang chờ kết quả từ hệ thống đích. | SCR-51 |
| MSG-28 | Error | Không thể tải lịch sử xử lý. | SCR-71 |
| MSG-29 | Warning | Thông tin quyền sử dụng chưa đầy đủ. | SCR-72 |
| MSG-30 | Warning | Chưa đủ điều kiện phân phối dữ liệu theo chính sách hiện tại. | SCR-50/SCR-61 |

## 9. Integration & API Requirements

**Nguyên tắc:** Không suy diễn endpoint, payload hoặc auth scheme khi chưa có API contract. Các API dưới đây là logical API inventory, không phải endpoint đã tồn tại.

| API ID | Chức năng | Method | Endpoint | Request/Response chính | Auth/Error | Trạng thái |
|---|---|---|---|---|---|---|
| API-01 | Upload document | [TBD] | [TBD] | file + metadata → document ref | Auth [TBD], file validation | [PROPOSED] |
| API-02 | List/get documents | [TBD] | [TBD] | filters/id → document data | RBAC [PROPOSED] | [PROPOSED] |
| API-03 | Get extraction | [TBD] | [TBD] | document id → extracted pages/text | RBAC [PROPOSED] | [PROPOSED] |
| API-04 | Update structure | [TBD] | [TBD] | unit/section changes → structure revision | RBAC [PROPOSED] | [PROPOSED] |
| API-05 | Create processing job | [TBD] | [TBD] | config → job id | validation/idempotency [TBD] | [PROPOSED] |
| API-06 | Get/retry/cancel job | [TBD] | [TBD] | job id/action → status | state transition [PROPOSED] | [PROPOSED] |
| API-07 | Provider configuration | [TBD] | [TBD] | provider/model/secret → config status | Secret protection [PROPOSED] | [PROPOSED] |
| API-08 | Exercise CRUD/review | [TBD] | [TBD] | exercise/review payload → revision/status | RBAC [PROPOSED] | [PROPOSED] |
| API-09 | Create export | [TBD] | [TBD] | dataset + format → export id | rights/approval policy [TBD] | [PROPOSED] |
| API-10 | Download artifact | [TBD] | [TBD] | artifact id → file stream/url | access/expiry [TBD] | [PROPOSED] |
| API-11 | LMS delivery | [TBD] | [TBD] | canonical dataset → target payload/result | External contract [TBD] | [CONFIRMED] direction only |

### 9.1. API concerns requiring decisions

- Authentication mechanism and token/session strategy: [TBD].
- API versioning and backward compatibility: [TBD].
- Upload strategy (multipart, direct-to-storage, chunked): [TBD].
- Large job status delivery (polling, SSE, WebSocket): [TBD].
- Idempotency key and duplicate request policy: [TBD].
- Rate limits, timeout, retry/backoff and dead-letter handling: [TBD].
- LMS target contract, sandbox and error mapping: [TBD].

## 10. Non-UI Functions: Jobs, Export, Notifications

| ID | Type | Mô tả | Trigger | Output | Error handling | Trạng thái |
|---|---|---|---|---|---|---|
| JOB-01 | Background Job | PDF extraction | Document accepted | Extracted content | Retry policy/stage error [TBD] | [PROPOSED] |
| JOB-02 | Background Job | OCR pages | OCR required | OCR text + metadata | Per-page error handling [TBD] | [PROPOSED] |
| JOB-03 | Background Job | Document structuring | Extraction completed | Unit/Section candidates | Allow manual correction [PROPOSED] | [PROPOSED] |
| JOB-04 | Background Job | AI generation/structuring | Config approved and job started | Exercise draft dataset | Provider timeout/quota/retry [TBD] | [PROPOSED] |
| JOB-05 | Background Job | Dataset validation | AI output persisted | Validation report | Invalid records retained for review [PROPOSED] | [PROPOSED] |
| JOB-06 | Background Job | Export generation | Export requested | JSON/CSV/XLSX artifact | Failed artifact state and retry [TBD] | [PROPOSED] |
| JOB-07 | Background Job | LMS delivery | API delivery requested | Delivery result | Idempotency/retry [TBD] | [PROPOSED] |
| NTF-01 | Notification | Job completed/failed | Job state change | In-app notification [TBD] | Channel/retry [TBD] | [TBD] |

Notification channel and realtime mechanism [TBD]. Scheduled report [N/A] for current baseline unless later required.

## 11. Non-functional Requirements

Không tự đặt SLA số khi chưa có dữ liệu vận hành. Các mục dưới đây là yêu cầu cần định lượng hoặc xác nhận.

| Nhóm | Yêu cầu | Trạng thái |
|---|---|---|
| Performance | Thời gian phản hồi UI/API cho thao tác đồng bộ; thời gian xử lý job phụ thuộc pages/OCR/provider. Target percentile và SLA [TBD] | [TBD] |
| Capacity | Concurrent users, PDFs/day, max file size/pages, max exercises/job, export size [TBD] | [TBD] |
| Availability & Backup | Availability target, backup frequency, RPO/RTO, restore test [TBD] | [TBD] |
| Security & RBAC | Server-side authorization; TLS; secret encryption; least privilege; file access isolation [PROPOSED]; standards/implementation [TBD] |
| Compatibility | Browser matrix, local/server OS, container runtime [TBD] | [TBD] |
| UX / Accessibility | Keyboard navigation, focus, contrast, accessible labels; conformance target [TBD] | [PROPOSED] |
| Audit Log | Actor, action, resource, timestamp, outcome; retention and tamper protection [TBD] | [PROPOSED] |
| Logging & Monitoring | Correlation ID, job-stage logs, provider errors, metrics, alert thresholds [PROPOSED]; tooling [TBD] |
| Data Retention & Privacy | Retention/delete rules for PDF, extracted text, prompts, AI output, exports, secrets and audit logs [TBD] | [TBD] |
| Localization | UI languages, content language handling, timezone and locale formatting [TBD] | [TBD] |

## 12. Acceptance Criteria (Given–When–Then)

Các AC sau là draft để làm rõ testable behavior; chưa phải tiêu chí nghiệm thu đã PO duyệt.

| AC ID | Function | Type | Given | When | Then | Status |
|---|---|---|---|---|---|---|
| AC-01 | FR-01 | Happy | User có quyền và PDF hợp lệ trong giới hạn đã cấu hình | Upload | Document được tạo và có trạng thái tiếp nhận | [PROPOSED] |
| AC-02 | FR-01 | Validation | File không phải PDF hoặc signature không hợp lệ | Upload | Hệ thống từ chối và không tạo job | [PROPOSED] |
| AC-03 | FR-01 | Permission | User không có quyền upload | Gọi upload | Server từ chối; không tạo document | [PROPOSED] |
| AC-04 | FR-02 | Happy | Có document user được phép xem | Mở danh sách | Chỉ resource được phép xuất hiện | [PROPOSED] |
| AC-05 | FR-05 | Happy | PDF có text layer và parser hỗ trợ | Chạy extraction | Nội dung và page references được lưu nếu parser cung cấp | [PROPOSED] |
| AC-06 | FR-06 | Edge | PDF có trang scan | Chạy extraction | OCR được kích hoạt nếu OCR được bật/cấu hình | [TBD] |
| AC-07 | FR-08/09 | Happy | Extraction hoàn tất | Nhận diện/chỉnh sửa Unit | Cấu trúc được lưu gắn với document | [PROPOSED] |
| AC-08 | FR-10/11 | Validation | Config thiếu field bắt buộc hoặc scope không hợp lệ | Start job | Không tạo job; chỉ rõ field/scope lỗi | [PROPOSED] |
| AC-09 | FR-12 | Permission | User không có quyền xử lý | Start job | Server từ chối | [PROPOSED] |
| AC-10 | FR-13 | Happy | Job đang chạy | Mở job detail | Status/stage mới nhất được hiển thị | [PROPOSED] |
| AC-11 | FR-14 | Edge | Job ở trạng thái không cho retry/cancel | Gửi retry/cancel | Hệ thống từ chối transition không hợp lệ | [PROPOSED] |
| AC-12 | FR-15 | Security | Admin lưu provider secret | Save và xem lại cấu hình | Secret không được trả về client dạng plaintext | [PROPOSED] |
| AC-13 | FR-17 | Happy | Source và config hợp lệ, provider sẵn sàng; một processing mode đã được chọn | Run processing | Exercise draft được lưu, gắn job/source reference và phản ánh mode đã chọn | [PROPOSED] |
| AC-14 | FR-17 | Edge | Provider timeout/quota error | Generate | Job ghi nhận lỗi stage; không đánh dấu hoàn tất giả | [PROPOSED] |
| AC-15 | FR-19 | Validation | Dataset thiếu field bắt buộc | Validate | Validation report chỉ rõ lỗi và dataset không đạt trạng thái valid | [PROPOSED] |
| AC-16 | FR-21 | Permission | User không có quyền edit exercise | Save edit | Server từ chối và dữ liệu không đổi | [PROPOSED] |
| AC-17 | FR-22 | Happy | Reviewer có quyền, revision ở trạng thái chờ review | Approve | Review record ghi actor/time/revision | [PROPOSED] |
| AC-18 | FR-24/25 | Happy | Dataset được chọn và JSON là format được hỗ trợ | Export JSON | JSON artifact được tạo theo schema version đã duyệt | [PROPOSED] |
| AC-19 | FR-26 | Edge | Dataset có nested/multi-answer fields chưa có mapping CSV được duyệt | Export CSV | Hệ thống không âm thầm làm mất dữ liệu; báo mapping chưa hỗ trợ | [PROPOSED] |
| AC-72 | FR-26 | CSV package | Dataset chứa exercises thuộc cả bốn core types | Export normalized CSV package | Manifest và các file liên quan bảo toàn exercise, type-specific content, answer-key status/data và source refs | [PROPOSED] |
| AC-73 | FR-26 | CSV fallback | Consumer không nhận được multi-file package | Export single CSV fallback | Complex content, answer key, source refs và metadata được serialize thành JSON string hợp lệ trong các cột đã định nghĩa | [PROPOSED] |
| AC-20 | FR-27 | Happy | Dataset hợp lệ và workbook layout đã được duyệt | Export XLSX | Workbook được tạo theo layout đã duyệt | [PROPOSED] |
| AC-21 | FR-28 | Permission | User không có quyền tải artifact | Download | Server từ chối | [PROPOSED] |
| AC-22 | FR-31 | Integration | Target API contract và credentials đã cấu hình | Send dataset | Request theo contract; kết quả được lưu | [TBD] |
| AC-23 | FR-36 | Rights | Rights record không đáp ứng policy phân phối đã duyệt | Export/API distribution | Hành động bị chặn hoặc yêu cầu xử lý theo policy | [TBD] |
| AC-24 | FR-03 | Happy | Document tồn tại và user được phép xem | Mở Document Detail | Metadata, trạng thái extraction và latest job được hiển thị | [PROPOSED] |
| AC-25 | FR-04 | Validation/Edge | Document đang được tham chiếu bởi job/dataset/export | Archive hoặc delete | Hệ thống kiểm tra dependency và áp dụng policy; không xóa âm thầm dữ liệu liên quan | [TBD] |
| AC-26 | FR-07 | Happy | Extraction có nội dung và page reference | Mở Extraction Preview | Nội dung theo trang và cảnh báo chất lượng khả dụng được hiển thị | [PROPOSED] |
| AC-27 | FR-16 | Validation | Provider/model đang disabled hoặc không khả dụng | Mở provider selector | Không cho chọn cấu hình không khả dụng; nêu lý do | [PROPOSED] |
| AC-28 | FR-18 | Edge/Audit | AI execution thành công hoặc thất bại | Kết thúc provider call | Ghi nhận provider/model/config version/usage nếu provider cung cấp; redact secret | [PROPOSED] |
| AC-29 | FR-20 | Permission | User có quyền xem một phạm vi exercise | Mở Exercise List và lọc | Chỉ trả về exercise trong phạm vi được phép và giữ đúng filter | [PROPOSED] |
| AC-30 | FR-23 | Validation | Dataset hợp lệ và scope thuộc dataset | Chọn scope export | Export request lưu đúng dataset/scope đã chọn | [PROPOSED] |
| AC-31 | FR-29 | Happy | Có export records user được phép xem | Mở Export History | Hiển thị actor, dataset, format, thời điểm và kết quả | [PROPOSED] |
| AC-32 | FR-30 | Security | Integration admin nhập target config hợp lệ | Save/validate target | Config được lưu; credential không được trả về plaintext | [PROPOSED] |
| AC-33 | FR-32 | Integration/Edge | Delivery request đã được gửi | Target phản hồi success/failure/pending | Delivery record lưu trạng thái và response summary; không nhầm accepted với completed | [PROPOSED] |
| AC-34 | FR-33 | Permission | OWNER được cấp quyền quản lý user/role | Tạo/cập nhật role assignment | Thay đổi được authorization và audit; user không đủ quyền bị từ chối | [PROPOSED] |
| AC-35 | FR-34 | Permission/Audit | User được phép xem processing history | Tìm kiếm theo filter | Chỉ hiển thị event trong scope và ghi nhận actor/action/resource/outcome | [PROPOSED] |
| AC-36 | FR-35 | Validation/Rights | User ghi nhận source, permission basis và evidence reference | Save rights record | Rights metadata được lưu ở trạng thái cần review; hệ thống không tự kết luận quyền phân phối hợp pháp | [PROPOSED] |

| AC-37 | FR-02 | Permission | Có document ngoài data scope của user | List documents | Không tiết lộ document hoặc metadata ngoài phạm vi được phép | [PROPOSED] |
| AC-38 | FR-03 | Permission | Document tồn tại nhưng user không có quyền đọc | Get Document Detail | Server từ chối; không trả metadata hoặc trạng thái job | [PROPOSED] |
| AC-39 | FR-05 | Edge | PDF hỏng, mã hóa hoặc parser không hỗ trợ | Run extraction | Extraction không được đánh dấu thành công; stage/error được ghi nhận và không gắn nội dung trích xuất giả | [PROPOSED] |
| AC-40 | FR-06 | Validation/Dependency | Trang scan cần OCR nhưng OCR chưa được bật hoặc cấu hình | Run extraction | Không giả định đã OCR; ghi nhận giới hạn/trạng thái theo cấu hình OCR | [TBD] |
| AC-41 | FR-07 | Edge | Extraction hoàn tất nhưng không có text preview khả dụng | Open Extraction Preview | Hiển thị trạng thái rỗng/lý do nếu có; không hiển thị nội dung mẫu như dữ liệu thật | [PROPOSED] |
| AC-42 | FR-08 | Edge | Không phát hiện Unit/Section candidate | Run structure detection | Hiển thị kết quả không có candidate; không tự tạo cấu trúc giả | [PROPOSED] |
| AC-43 | FR-09 | Happy | User chỉnh sửa tên/thứ tự/page range và lưu cấu trúc | Save structure revision | Tạo revision mới lưu đúng giá trị user xác nhận | [CONFIRMED] |
| AC-44 | FR-09 | Integrity | Processing job được tạo từ structure revision đã lưu | Start processing job | Job tham chiếu đúng revision đã chọn; revision khác không âm thầm đổi scope job | [PROPOSED] |
| AC-45 | FR-10 | Happy | Document có structure revision hợp lệ | Select processing scope | Scope được lưu đúng lựa chọn và chỉ tham chiếu Unit thuộc document | [PROPOSED] |
| AC-46 | FR-11 | Happy | User chọn core exercise types đã hỗ trợ và config hợp lệ | Save processing config | Config lưu đúng enum đã chọn trong bốn core types đã xác nhận | [PROPOSED] |
| AC-47 | FR-11 | Validation | PDF chứa exercise type chưa được hỗ trợ bởi extension schema | Configure processing | Không tự ánh xạ type lạ thành core type; hiển thị trạng thái cần xử lý/không hỗ trợ | [CONFIRMED] |
| AC-48 | FR-12 | Happy | User có quyền; source, structure revision và config hợp lệ | Start processing job | Tạo job identity riêng gắn document, revision và config đã chọn | [PROPOSED] |
| AC-49 | FR-13 | Edge/Recovery | Client mất kết nối SSE trong khi job vẫn chạy | Reconnect hoặc polling fallback | Client lấy lại trạng thái job hiện tại qua fallback; không tự suy diễn tiến độ đã mất | [PROPOSED] |
| AC-50 | FR-14 | Validation | Job ở trạng thái policy cho phép retry hoặc cancel | Request retry/cancel | Kiểm tra state transition trước khi chấp nhận; ghi nhận action và trạng thái mới | [PROPOSED] |
| AC-51 | FR-15 | Permission | User không thuộc nhóm quản trị provider | Create/update provider config | Server từ chối; provider config hiện hữu không thay đổi | [PROPOSED] |
| AC-52 | FR-16 | Happy | Có provider/model được admin bật và khả dụng | Select provider/model | Cho phép chọn cấu hình enabled; job lưu tham chiếu cấu hình được chọn | [PROPOSED] |
| AC-53 | FR-17 | Mode isolation | Hai job riêng lần lượt chọn generate_new và extract_restructure | Run processing | Mỗi job chạy theo mode đã chọn; không tự trộn hai mode trong cùng job | [CONFIRMED] |
| AC-54 | FR-18 | Edge/Audit | Provider không cung cấp usage metrics | Persist execution metadata | Ghi metadata có sẵn và thể hiện metrics không khả dụng; không tự tạo giá trị | [PROPOSED] |
| AC-55 | FR-19 | Happy | Dataset đủ field/reference theo canonical schema version | Validate dataset | Structural checks pass; không tuyên bố nội dung học thuật đúng chỉ từ schema validation | [PROPOSED] |
| AC-56 | FR-21 | Happy | User có quyền edit và exercise đang ở trạng thái cho phép sửa | Save exercise changes | Lưu revision mới hoặc audit trail theo cơ chế versioning; không làm mất lịch sử | [PROPOSED] |
| AC-57 | FR-22 | Permission | User không có quyền review/approve hoặc revision không chờ review | Submit review decision | Server từ chối; không thay đổi review state | [PROPOSED] |
| AC-58 | FR-23 | Permission/Integrity | Dataset hoặc Unit được chọn ngoài quyền hoặc không thuộc dataset | Create export request | Request bị từ chối; không tạo artifact từ dữ liệu ngoài scope | [PROPOSED] |
| AC-59 | FR-24 | Validation | Export request gửi nhiều hơn một format trong initial scope | Create export request | Request bị từ chối; mỗi request chỉ có một format | [CONFIRMED] |
| AC-60 | FR-25 | Rights | Dataset draft được export cho internal review | Create JSON export | Artifact gắn nhãn draft/internal; không phải approval cho public/API distribution | [CONFIRMED] |
| AC-61 | FR-27 | Contract | Dataset có Exercises, Options, MatchingPairs và Metadata | Create XLSX export | Workbook có các sheet đã xác nhận, record liên kết bằng exercise_id; columns theo contract được duyệt | [CONFIRMED] |
| AC-62 | FR-28 | Edge | Artifact hết hạn hoặc bị revoke theo policy cấu hình | Download artifact | Server không trả file; hiển thị trạng thái không còn khả dụng | [PROPOSED] |
| AC-63 | FR-29 | Permission | User yêu cầu export history ngoài data scope | Open Export History | Chỉ trả record được phép; không tiết lộ metadata ngoài scope | [PROPOSED] |
| AC-64 | FR-30 | Validation | Integration config thiếu field bắt buộc theo target contract | Validate integration config | Không kích hoạt config; chỉ rõ field thiếu theo contract target | [TBD] |
| AC-65 | FR-31 | Blocked dependency | Chưa có target API contract hoặc sandbox/credentials hợp lệ | Send dataset | Không gửi theo endpoint/payload giả định; delivery không được báo thành công | [CONFIRMED] |
| AC-66 | FR-32 | Edge | Target trả accepted nhưng chưa xác nhận completed | Refresh delivery status | Giữ accepted/pending theo contract; không hiển thị completed khi chưa xác nhận | [PROPOSED] |
| AC-67 | FR-33 | Permission | User không có quyền OWNER/admin trên server deployment | Change user/role assignment | Server từ chối và không thay đổi assignment | [PROPOSED] |
| AC-68 | FR-34 | Permission | User không được cấp quyền xem history của resource | Query processing history | Không rò rỉ event details ngoài access scope | [PROPOSED] |
| AC-69 | FR-35 | Validation | Rights record thiếu source hoặc permission basis | Save rights record | Không chuyển record sang reviewed/approved; phần thiếu được thể hiện rõ | [PROPOSED] |
| AC-70 | FR-36 | Rights | Distribution request thiếu approval hợp lệ hoặc rights policy không đạt | Request API/public distribution | Không cho phép distribution; draft/internal export được phân biệt theo PD-04 | [CONFIRMED] |
| AC-71 | FR-19 | Schema/version | Dataset declares schema_version and core exercise payloads follow the matching schema | Validate canonical dataset | Structural validation checks schema version and type-specific core payload shape; it does not claim academic correctness | [PROPOSED] |
| AC-74 | FR-27 | XLSX contract | Dataset contains multiple exercise types and nested payloads | Export XLSX | Workbook contains Exercises, Options, MatchingPairs and Metadata; Exercises preserves full content/answer payloads, Options projects option correctness when available, and child rows link by exercise_id | [PROPOSED] |
| AC-75 | FR-17 | Provenance | Job mode and exercise origin are available | Persist exercise record | Dataset retains job-level processing_mode and per-exercise provenance.origin without treating them as interchangeable | [PROPOSED] |
| AC-76 | FR-26 | CSV lossless package | Dataset contains all four core types and at least one extension type with nested content/answer data | Export normalized CSV package | `exercise_content.csv.content_json` and `answer_key_status.csv.answer_data_json` preserve complete content and answer payloads; type-specific child files are projections and no core/extension payload is silently lost | [PROPOSED] |
| AC-77 | FR-19 | Semantic integrity | Dataset contains cross-record references, source page ranges and type-specific answer payloads | Run semantic validation with the saved structure revision available | Validator reports duplicate IDs, reversed page ranges, unresolved source/Unit/answer references, placeholder mismatches and incomplete `provided` answer payloads; it does not claim academic correctness | [PROPOSED] |

Coverage review note: AC-01..AC-77 broaden FR × scenario coverage. [PROPOSED] ACs need PO review; [TBD] cases depend on missing policy/contract/evidence. No AC execution is implied. Các FR có background/offline behavior cần thêm Edge/Retry criteria tương ứng.

## 13. Traceability Matrix & Open Questions

### 13.1. Traceability Matrix (initial)

| BRD Req | Module | SRS FR | Rule | Screen | AC | Trạng thái |
|---|---|---|---|---|---|---|
| REQ-01/02 | WEB-MOD-01 | FR-01..04 | SBR-01..04 | SCR-10..12 | AC-01..04, AC-24..25, AC-37..38 | [PROPOSED] |
| REQ-03 | WEB-MOD-02 | FR-05..07 | SBR-05..06 | SCR-20 | AC-05..06, AC-26, AC-39..41 | [PROPOSED] |
| REQ-04/05 | WEB-MOD-02/03 | FR-08..10 | SBR-07..08 | SCR-21/SCR-30 | AC-07..08, AC-42..45 | REQ-04 / PD-01 [CONFIRMED] Option C; REQ-05 [PROPOSED] |
| REQ-06 | WEB-MOD-03 | FR-11 | SBR-09 | SCR-30 | AC-08, AC-46..47 | [PROPOSED] |
| REQ-07 | WEB-MOD-04 | FR-15/16/18 | SBR-13/15 | SCR-60/SCR-30/SCR-31 | AC-12, AC-27..28, AC-51..54 | [CONFIRMED] direction; details proposed |
| REQ-08 | WEB-MOD-04 | FR-17 | SBR-14 | SCR-31 | AC-13..14, AC-53, AC-75 | [CONFIRMED] both modes; detailed pipeline/provenance [TBD] |
| REQ-09/10 | WEB-MOD-05 | FR-19..22 | SBR-16..19 | SCR-40..41 | AC-15..17, AC-29, AC-55..57, AC-71, AC-77 | [PROPOSED] |
| REQ-11 | WEB-MOD-06 | FR-25 | SBR-22 | SCR-50..51 | AC-18, AC-60 | [CONFIRMED] format |
| REQ-12 | WEB-MOD-06 | FR-26 | SBR-23 | SCR-50..51 | AC-19, AC-72..73, AC-76 | [CONFIRMED] format |
| REQ-13 | WEB-MOD-06 | FR-27 | SBR-24 | SCR-50..51 | AC-20, AC-61, AC-74 | [CONFIRMED] format |
| REQ-14 | WEB-MOD-06 | FR-24 | SBR-21 | SCR-50 | AC-18, AC-59 | [CONFIRMED] |
| REQ-15 | WEB-MOD-07 | FR-30..32 | SBR-27..29 | SCR-61/SCR-51 | AC-22, AC-32..33, AC-64..66 | [CONFIRMED] direction; contract TBD |
| REQ-16 | WEB-MOD-08 | FR-35..36 | SBR-32..33 | SCR-72/SCR-50 | AC-23, AC-36, AC-69..70 | [PROPOSED] |
| REQ-17 | WEB-MOD-08 | FR-34 | SBR-31 | SCR-71 | AC-35, AC-68 | [PROPOSED] |

### 13.2. Open Questions / Assumption Tracker

| ID | Hạng mục | Câu hỏi / Giả định | Owner | Status |
|---|---|---|---|---|
| Q-01 | Platform | Web application hay CLI/desktop? | PO | **Closed** — Web [CONFIRMED] |
| Q-02 | PDF limits | Text extraction first; numeric file/page/concurrency limits TBD pending sample PDFs and deployment capacity (PD-13). | PO/Tech Lead | Partially resolved; limits TBD |
| Q-03 | OCR | OCR extension point; scanned-PDF MVP scope, languages, engine and confidence policy TBD pending representative-PDF evaluation (PD-13). | PO/Tech Lead | Partially resolved; scope TBD |
| Q-04 | Structure | Rule nhận diện Unit/Section; manual correction? | PO/BA | Open |
| Q-05 | Exercise types | Core MVP types: multiple_choice, fill_in_the_blank, matching, word_formation; extensibility for other PDF types confirmed. Extension schema/handling TBD. | PO | Resolved — scope direction confirmed |
| Q-06 | Generation mode | Hỗ trợ cả generate_new và extract_restructure; chọn một mode cho từng processing job. Provenance, mode-specific prompt/validation và xử lý PDF chứa cả hai dạng TBD (PD-03). | PO | Resolved — scope confirmed; details TBD |
| Q-07 | Providers | Admin quản lý tập trung; editor chỉ chọn cấu hình enabled. Provider/model ban đầu TBD (PD-06). | PO/Tech Lead | Partially resolved; catalogue TBD |
| Q-08 | AI configuration | Provider/model config do admin quản lý; quyền prompt/parameters chi tiết TBD (PD-06). | PO | Partially resolved; details TBD |
| Q-09 | Approval | Draft export nội bộ có label; API/public distribution cần approval + rights gate (PD-04). | PO | Resolved — CONFIRMED policy direction |
| Q-10 | User model | Local single-user; server authentication/RBAC; detailed role matrix TBD (PD-05). | PO | Resolved — split confirmed; details TBD |
| Q-11 | Deployment | Define local/server topology, supported OS, container, storage and backup before architecture freeze; values TBD (PD-14). | Tech Lead | Open — TBD |
| Q-12 | LMS API | Target platform/API docs/sandbox/auth/payload chưa được cung cấp (PD-11). | PO/Integration owner | Blocked — external input required |
| Q-13 | JSON schema | Tool-owned versioned canonical schema; fields/versioning policy TBD (PD-07). | PO/Tech Lead | Resolved — approach confirmed; details TBD |
| Q-14 | CSV mapping | Normalized multi-file package; JSON-in-cell fallback if package unsupported (PD-08). Column contract TBD. | PO/BA | Resolved — approach confirmed; details TBD |
| Q-15 | XLSX layout | Exercises + Options + MatchingPairs + Metadata sheets linked by exercise_id (PD-09); columns/format TBD. | PO/BA | Resolved — approach confirmed; details TBD |
| Q-16 | Rights | Uploader records source/basis/evidence; designated owner/reviewer approves distribution. Approver/evidence standard TBD (PD-12). | PO/Legal | Resolved — workflow confirmed; details TBD |
| Q-17 | Retention | Define retention/deletion by data class before architecture freeze; durations TBD (PD-14). | PO/Tech Lead | Open — TBD |
| Q-18 | Scale/SLA | Derive measurable NFR from workload profile; actual targets TBD pending evidence (PD-15). | PO/Tech Lead | Open — evidence required |
| Q-19 | Authentication | Login, SSO, local single-user mode? | PO | Open |
| Q-20 | UI language | Keep localization-ready; select initial UI language based on operator group, not PDF content language (PD-17). | PO | Direction confirmed; initial language TBD |
| Q-21 | Browser | Derive supported browser/version matrix from operator environment and support needs (PD-15). | PO/Tech Lead | Open — evidence required |
| Q-22 | Job updates | SSE với polling fallback (PD-16); feasibility/reconnect behavior TBD. | Tech Lead | Resolved — approach confirmed; details TBD |
| Q-23 | Export policy | Một format cho mỗi export request trong initial scope (PD-10). | PO | Resolved — CONFIRMED |
| Q-24 | Design System | Reuse existing product/company Design System if available; otherwise propose small admin UI kit for review. No design system approved yet (PD-18). | PO/Designer | Direction confirmed; design approval TBD |

### 13.3. Decision Log

| DEC ID | Ngày | Quyết định | Lý do | Người chốt | Trạng thái |
|---|---|---|---|---|---|
| DEC-01 | 02/01/2027 | Giao diện chính của PDF-to-Learning Tool là Web Application | Người dùng xác nhận trực tiếp | User/PO | [CONFIRMED] |
| DEC-02 | 02/01/2027 | Tiếp tục dùng SRS Web Template v2.2 làm template chính | Phù hợp hệ thống Web độc lập | Draft recommendation | [PROPOSED] |
| DEC-03 | 02/01/2027 | Local và Server là hai môi trường triển khai cần hỗ trợ | Kế thừa BRD | User | [CONFIRMED] |
| DEC-04 | 02/01/2027 | Hỗ trợ multi-provider và JSON/CSV/XLSX output | Kế thừa BRD | User | [CONFIRMED] |
| DEC-05 | 02/01/2027 | Dùng canonical dataset làm nguồn dữ liệu cho exporters | Tránh sai khác giữa format | Draft recommendation | [PROPOSED] |
| DEC-06 | 02/01/2027 | Hỗ trợ generate_new và extract_restructure, chọn mode theo từng job | PO xác nhận PD-03 Option C | User/PO | [CONFIRMED] |
| DEC-07 | 02/01/2027 | Draft export nội bộ; API/public distribution cần approval và rights gate | PO ủy quyền áp dụng PD-04 Option B | User/PO | [CONFIRMED] |
| DEC-08 | 02/01/2027 | Local single-user; server cần authentication/RBAC | PO ủy quyền áp dụng PD-05 Option C | User/PO | [CONFIRMED] |
| DEC-09 | 02/01/2027 | Provider config tập trung do admin quản lý; editor chọn cấu hình enabled | PO ủy quyền áp dụng PD-06 Option A | User/PO | [CONFIRMED] |
| DEC-10 | 02/01/2027 | Tool-owned versioned canonical exercise schema | PO ủy quyền áp dụng PD-07 Option B | User/PO | [CONFIRMED] |
| DEC-11 | 02/01/2027 | CSV normalized package với JSON-in-cell fallback | PO ủy quyền áp dụng PD-08 | User/PO | [CONFIRMED] |
| DEC-12 | 02/01/2027 | XLSX gồm Exercises, Options, MatchingPairs, Metadata liên kết exercise_id | PO ủy quyền áp dụng PD-09 Option B | User/PO | [CONFIRMED] |
| DEC-13 | 02/01/2027 | Một format cho mỗi export request trong initial scope | PO ủy quyền áp dụng PD-10 Option A | User/PO | [CONFIRMED] |
| DEC-14 | 02/01/2027 | Rights evidence capture và designated distribution approval | PO ủy quyền áp dụng PD-12 Option B | User/PO | [CONFIRMED] |
| DEC-15 | 02/01/2027 | SSE với polling fallback cho job progress | PO ủy quyền áp dụng PD-16 Option B | User/PO | [CONFIRMED] |

---

## Phụ lục A — Data Contract / Exercise Schema

**Trạng thái:** [PROPOSED] — contract review baseline, chưa PO/Tech Lead approved.

- Canonical envelope, exercise record, four core type payloads, provenance, answer-key semantics and validation layers: [DATA-CONTRACT.md](./DATA-CONTRACT.md).
- Candidate JSON Schema v1.0.0: [schemas/exercise-dataset.schema.json](../schemas/exercise-dataset.schema.json).
- Example dataset containing the four core types and one extension type: [examples/canonical-dataset.example.json](../examples/canonical-dataset.example.json).
- Field names and mappings remain proposed until DC-01..DC-12 are resolved. The schema is not a production API or database schema.

## Phụ lục B — Export Contract Questions

The current proposed CSV/XLSX mapping is documented in [DATA-CONTRACT.md](./DATA-CONTRACT.md).

| Format | Đã xác nhận | Cần chốt |
|---|---|---|
| JSON | Có export JSON | Canonical schema, versioning, nested structures, null/optional fields |
| CSV | Có export CSV | Column mapping, multi-answer/matching, escaping, encoding, delimiter |
| XLSX | Có export .xlsx | Workbook sheets, columns, formatting, large-file behavior |
| API | Có định hướng API integration | Target LMS, endpoint, auth, payload mapping, idempotency, retries |

## Phụ lục C — Approval

| Vai trò | Người phê duyệt | Trạng thái | Ngày |
|---|---|---|---|
| Sponsor | Chưa chỉ định | Pending | — |
| Product Owner | Chưa chỉ định | Pending | — |
| PM / BA | Chưa chỉ định | Pending | — |
| Tech Lead / Solution Architect | Chưa chỉ định | Pending | — |

**Kết thúc — PDF-to-Learning Tool SRS Web v0.11 (DRAFT / IN REVIEW).**
