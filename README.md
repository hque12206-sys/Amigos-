# Amigos-

Ví dụ nhỏ cho bài trình bày **Code Review tự động với SonarQube/SonarCloud**.
Project dùng JavaScript, ESLint, Prettier, Vitest coverage, GitHub Actions và
`sonar-project.properties` để chạy quét tự động trên SonarCloud.

## Nội dung demo

- `src/auth.js`: ví dụ refactor login an toàn hơn, không hard-code token.
- `src/sonarIssue.js`: chuyển một cảnh báo SonarCloud thành nội dung GitHub Issue.
- `tests/`: unit test tạo báo cáo coverage dạng LCOV cho SonarCloud.
- `.github/workflows/code-review.yml`: workflow chạy lint, format, test coverage và SonarCloud scan.
- `.github/ISSUE_TEMPLATE/sonar-quality-issue.md`: mẫu issue quản lý lỗi code-quality.

## Chạy local

```bash
npm ci
npm run lint
npm run format:check
npm test -- --coverage
```

## Thiết lập SonarCloud

1. Vào SonarCloud và import GitHub repository `hque12206-sys/Amigos-`.
2. Chọn CI-based analysis bằng GitHub Actions.
3. Tạo token trên SonarCloud.
4. Thêm GitHub repository secret tên `SONAR_TOKEN`.
5. Kiểm tra lại `sonar-project.properties`:
   - `sonar.organization=hque12206-sys`
   - `sonar.projectKey=hque12206-sys_Amigos-`

Nếu SonarCloud hiển thị organization key hoặc project key khác khi import, sửa hai
dòng trên theo đúng giá trị SonarCloud cung cấp.

## Quy trình review

1. Developer tạo branch và mở Pull Request.
2. GitHub Actions chạy lint, format check, test coverage và SonarCloud scan.
3. Nếu Quality Gate fail, tạo GitHub Issue bằng template `SonarCloud Quality Issue`.
4. PR sửa lỗi ghi `fixes #ID` để tự đóng issue khi merge.
