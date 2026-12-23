# Nguyễn Lam Sơn · CV & Portfolio

Hồ sơ song ngữ Việt – Anh với hai cách xem. Bản tiêu chuẩn tập trung vào kinh nghiệm và dự án. Bản 3D dùng Three.js để dẫn người xem qua chín mục, có chế độ giảm chuyển động và phương án hiển thị khi WebGL không khả dụng.

| Đường dẫn | Nội dung |
| --- | --- |
| `/` | CV tiêu chuẩn |
| `/3d` | CV 3D theo nhịp cuộn |
| `/projects` | Thư viện dự án và các ví dụ tương tác |
| `/contact` | Liên hệ và trao đổi ý tưởng |
| `/cv` | Bản trình bày để in |

Hai giao diện cùng tải PDF theo ngôn ngữ đang chọn. Xem [CV tiếng Việt](public/downloads/Nguyen-Lam-Son-vi.pdf) hoặc [CV tiếng Anh](public/downloads/Nguyen-Lam-Son-en.pdf).

## Chạy trên máy

Dự án sử dụng Next.js App Router, React, TypeScript và Three.js. Dùng Node.js từ 20.9 và npm. Trên bản sao mới từ GitHub, chạy các lệnh sau tại thư mục chứa `package.json`.

```sh
npm ci
npm run dev
```

Mở [localhost:3000](http://localhost:3000) hoặc [localhost:3000/3d](http://localhost:3000/3d).

## Cấu trúc

```text
src/
  app/                 Trang, bố cục, CSS và biểu tượng trang
  components/          Thành phần giao diện và tương tác
    room/              Camera, mô hình, kỹ năng và nội dung 3D
  data/                Hồ sơ, học vấn, dự án và dữ liệu minh họa
  assets/images/       Ảnh được import và đóng gói cùng mã nguồn
    brand/             Biểu trưng cá nhân
    icons/             Biểu tượng công cụ
    profile/           Học vấn, kinh nghiệm và hạ tầng
    projects/          Ảnh bổ sung cho thư viện và dải phim
    studio/            Bầu trời, vật liệu, đồ họa và ảnh dự phòng 3D
public/
  assets/              Chân dung, hiệu ứng mở đầu và ảnh có URL cố định
    projects/          Ảnh dự án và hình minh họa tương tác
  downloads/           Hai tệp PDF dùng cho nút tải CV
scripts/
  assets/              Công cụ chuẩn bị ảnh từ nguồn ngoại tuyến
  export_movies.py     Xuất dữ liệu mẫu từ đồ án
  qa.mjs               Bộ kiểm thử cũ, có phần dành cho cảnh phòng trước đây
  intro-qa.mjs         Kiểm tra hoạt ảnh mở đầu
```

- Thay ảnh được import tại `src/assets/images` và giữ đúng chữ hoa, chữ thường trong đường dẫn. Các ảnh dùng qua URL nằm trong `public/assets`. Riêng `src/app/icon.svg` là biểu tượng theo quy ước của Next.js.
- Khi cập nhật CV, kiểm tra cả hai ngôn ngữ và thay hai tệp trong `public/downloads` nếu nội dung bản in thay đổi. Lệnh build không tự ghi lại PDF.
- Bản chạy đã có sẵn ảnh và dữ liệu. Các công cụ tạo lại ảnh và dữ liệu cần nguồn riêng trên máy tác giả. Thư mục `local/` chứa bản gốc, lưu trữ và báo cáo kiểm thử, được loại khỏi Git.

## Kiểm tra bản phát hành

```sh
npm run typecheck
npm run build
```

Để xem bản production sau khi build, chạy `npm start`.
