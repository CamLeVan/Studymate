# ADR-001 — Backend stack khởi đầu

## Quyết định

Xây dựng Modular Monolith bằng Node.js + TypeScript + Fastify, PostgreSQL qua `pg`, validation bằng Zod và test bằng Vitest. Mỗi module có presentation/application/domain/infrastructure; shared chỉ giữ cross-cutting concerns.

## Lý do

- Codebase mobile hiện tại đã dùng TypeScript.
- Fastify giữ HTTP layer gọn, testable bằng `app.inject()` và không áp đặt cấu trúc sai với module boundaries.
- PostgreSQL đáp ứng transaction, ràng buộc và migration cho dữ liệu học vụ/cộng tác.
- Chưa dùng ORM ở Task 1a để không khóa schema/model trước khi module ownership và migration conventions được kiểm thử.

## Không nằm trong quyết định này

SSO VKU, provider email/push, object storage, hosting và backup provider vẫn cần credential/contract do chủ hệ thống cung cấp. Các integration này được che sau adapter interface; không có endpoint production nào được kích hoạt ở Task 1a.

## Hậu quả

Mỗi thay đổi database phải là migration SQL reviewable. Code không được import infrastructure/repository của module khác; giao tiếp xuyên module qua public application contract hoặc outbox event.
