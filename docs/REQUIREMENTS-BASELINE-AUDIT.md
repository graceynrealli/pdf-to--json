# PDF-to-Learning Tool — Requirements Baseline Audit

> **Ngày kiểm tra:** 02/01/2027  
> **Phạm vi:** BRD v0.2 và SRS Web v0.9 trên nhánh `main`, đối chiếu với các template được cung cấp trong conversation.  
> **Trạng thái:** DOCUMENTATION AUDIT — IN PROGRESS  
> **Giới hạn:** Chỉ rà soát tài liệu. Không thay đổi source code, database, API implementation, deployment hoặc release.

## 1. Baseline đã kiểm tra

| Artifact | Baseline | Kết quả |
|---|---|---|
| `docs/BRD.md` | v0.2, DRAFT / IN REVIEW | Giữ trạng thái draft; đồng bộ nền tảng Web đã được xác nhận |
| `docs/SRS-WEB.md` | v0.7, DRAFT / IN REVIEW | Có 8 module flows/lifecycles và A-F coverage cho 21/21 màn hình; unresolved decisions vẫn TBD |
| `digo_srs_template_web.md` | Template v2.2 Standard | Xác minh trực tiếp từ file template được cung cấp |
| `BRD_Template_Standard_v2.1.md` | Template Standard v2.1 | Xác minh trực tiếp từ file template được cung cấp |

## 2. Findings

| ID | Severity | Finding | Evidence / Impact | Remediation | Status |
|---|---|---|---|---|---|
| AUD-001 | High | BRD còn ghi Platform là TBD dù người dùng đã xác nhận Web | BRD mục 0.1, 7.1, Q-01 không nhất quán với SRS và quyết định ngày 02/01/2027 | Đồng bộ Web [CONFIRMED], đóng Q-01, ghi DEC-09 | FIXED |
| AUD-002 | High | BRD và SRS dùng chung namespace `MOD-xx` nhưng phân rã khác nhau | BRD có 12 business modules; SRS có 8 Web modules. Dễ gây nhầm lẫn khi trace FR, API, test và backlog | Đổi mã module SRS thành `WEB-MOD-xx`; thêm crosswalk tới BRD `MOD-xx`; đồng bộ sitemap, registry và module detail | FIXED |
| AUD-003 | High | SRS chưa hoàn thành các phần đặc tả UI-Ready bắt buộc của template Web | Template yêu cầu User Flow, Status Lifecycle, FR, UI Rules và Screen Specification A-F. User Flow/Status Lifecycle đã có cho 8 module; A-F mới bao phủ 14/21 màn hình | Hoàn thiện module-by-module và screen-by-screen; mục chưa có dữ liệu phải ghi TBD/N/A có lý do | OPEN |
| AUD-004 | Medium | Traceability BRD REQ → SRS module/FR/AC cần được kiểm tra sau khi chuẩn hóa module crosswalk | Traceability matrix đã map đủ REQ-01..17; coverage annex xác nhận FR-01..36 đều có ít nhất một AC và không phát hiện orphan ID | Duy trì coverage matrix khi thay đổi requirement; tiếp tục kiểm tra chất lượng nội dung AC | FIXED (ID mapping); AC depth remains open |
| AUD-005 | Medium | Xác nhận chọn định dạng export có nguy cơ bị hiểu thành chọn nhiều định dạng cùng lúc | User xác nhận có option chọn định dạng; chưa xác nhận multi-select trong cùng một request. BRD phụ lục và SRS có một số câu dùng số nhiều | Giữ chọn format là confirmed; multi-format cùng request là TBD | FIXED |
| AUD-006 | Medium | Approval và rights gate vẫn là đề xuất, không phải baseline đã duyệt | BRD Q-09 và Q-16; SRS AC-23 còn TBD. Không đủ cơ sở khóa export policy | Giữ PROPOSED/TBD; đưa thành quyết định PO theo nhóm, không tự triển khai | OPEN |
| AUD-007 | Medium | User model/authentication và RBAC chưa được xác nhận | BRD Q-10; SRS Q-19; role catalog và permission matrix mới là đề xuất | Giữ các role/permission là PROPOSED; không coi login/RBAC là confirmed | OPEN |
| AUD-008 | Medium | Output contracts chưa đủ chi tiết để nghiệm thu hoặc implement | JSON schema, CSV mapping, XLSX layout, API target/auth/idempotency đều TBD | Tạo decision package cho Q-12..Q-15 và liên kết với FR/AC | OPEN |
| AUD-009 | Medium | NFR chưa có target đo lường | File size/pages, throughput, SLA, availability, RPO/RTO, retention, browser matrix chưa có số liệu | Thu thập product/technical constraints; không tự bịa target | OPEN |
| AUD-010 | Low | SRS cần rà soát độ đầy đủ của từng FR và AC | SRS hiện ghi rõ mỗi FR cần Happy/Validation/Permission; AC chỉ bao phủ một phần trường hợp và nhiều AC còn TBD | Tạo coverage matrix FR × Happy × Validation × Permission × Edge/Retry | OPEN |
| AUD-011 | High | SRS và BRD tái sử dụng cùng namespace `BR-xx` cho hai tập business rules khác nhau | BRD có BR-01..09; SRS có BR-01..33 với nội dung khác nhau, khiến trích dẫn rule không rõ nguồn | Đổi rule chi tiết SRS thành `SBR-xx`; giữ `BR-xx` cho BRD | FIXED |
| AUD-012 | High | Sitemap, Screen Registry, module detail và crosswalk trước đó không cùng một phân rã module | SRS có 8 module detail nhưng sitemap/crosswalk chỉ phản ánh 7 nhóm và gán nhầm Exercise Review/AI Provider | Chuẩn hóa 8 WEB-MOD, screen ownership và BRD crosswalk | FIXED |

## 3. Confirmed baseline sau audit

Các điểm được phép coi là confirmed theo trao đổi hiện có:

- Sản phẩm là công cụ độc lập, không phải module nhúng trong LMS.
- Deployment cần hỗ trợ local và server.
- Giao diện sản phẩm là Web Application.
- Hỗ trợ multi-provider ở mức định hướng.
- Đầu ra hỗ trợ JSON, CSV, Excel (.xlsx), có lựa chọn định dạng.
- Có định hướng tích hợp nền tảng học tập qua API; API contract vẫn TBD.

Không được suy ra các điểm sau là confirmed: danh sách exercise types, multi-user/RBAC, authentication, OCR languages/engine, approval policy, rights evidence policy, schema JSON, CSV/XLSX layout, API contract, SLA, stack hoặc database.

## 4. Quyết định / câu hỏi cần PO xử lý theo nhóm

1. **Product workflow:** Q-04, Q-05, Q-06, Q-09 — cấu trúc Unit/Section, exercise types, generation mode, approval policy.
2. **Users & access:** Q-08, Q-10, Q-19 — ai dùng, authentication, role và quyền cấu hình.
3. **AI & document processing:** Q-02, Q-03, Q-07 — giới hạn PDF, OCR, provider/model khởi điểm.
4. **Data & delivery contracts:** Q-12, Q-13, Q-14, Q-15, Q-23 — LMS API, JSON schema, CSV/XLSX mapping, single/multi-format export.
5. **Operations & compliance:** Q-11, Q-16, Q-17, Q-18, Q-21, Q-22 — deployment topology, rights, retention, scale/SLA, browser, job updates.
6. **UX foundation:** Q-20, Q-24 — UI language và Design System.

## 5. Next documentation work

| Order | Work package | Exit criteria | Permission boundary |
|---|---|---|---|
| 1 | SRS Template Coverage | Tất cả heading bắt buộc của Template v2.2 có nội dung hoặc TBD/N/A có lý do | Documentation only |
| 2 | Module & Screen Specs | Mỗi WEB-MOD có flow, lifecycle, FR, UI rules; mỗi SCR có A-F | Documentation only |
| 3 | Traceability & Test Coverage | 17/17 REQ map; 36/36 FR có AC; 21/21 screen có A-F | Initial mapping matrix created in `docs/TRACEABILITY-COVERAGE.md`; test-type depth remains open |
| 4 | PO Decision Pack | Câu hỏi được gom theo chủ đề, có options, impact, recommendation và trạng thái | CREATED — `docs/PO-DECISION-PACK.md`; PROPOSED only, không tự chốt |
| 5 | Baseline Readiness Review | Không còn ID collision, status contradiction hoặc untracked TBD; PO approval vẫn tách biệt | No coding / no DB / no API implementation / no deploy |

## 6. Approval status

- BRD: DRAFT / IN REVIEW — NOT PO APPROVED.
- SRS: DRAFT / IN REVIEW — NOT PO APPROVED.
- Documentation audit: findings recorded; remediation partially completed.
- Implementation authorization: NOT GRANTED by this documentation audit.
