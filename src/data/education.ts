export const academic = "NguyenLamSon-123";
export const personal = "Nlamson04";
export const subjects = [
  {
    vi: [
      "Khoa học dữ liệu",
      "Phân tích khám phá (EDA), tiền xử lý và ghép bảng JSON, phân cụm K-Means, gợi ý theo nội dung bằng TF-IDF và độ tương đồng cosine.",
    ],
    en: [
      "Data science",
      "Exploratory data analysis (EDA), JSON preprocessing and joins, K-Means clustering, and content-based filtering with TF-IDF and cosine similarity.",
    ],
  },
  {
    vi: [
      "Cơ sở dữ liệu quan hệ",
      "Mô hình hóa quan hệ giữa khách hàng, tài khoản và giao dịch. Viết truy vấn SQL cho hệ thống quản lý ngân hàng.",
    ],
    en: [
      "Relational databases",
      "Modelled customers, accounts and transactions and wrote SQL queries for a banking management system.",
    ],
  },
  {
    vi: [
      "Lập trình ứng dụng di động",
      "Thiết kế giao diện, xử lý nhập liệu và hiển thị dữ liệu trên thiết bị Android bằng Android Studio.",
    ],
    en: [
      "Android development",
      "Designed mobile interfaces and handled user input and data display on Android devices with Android Studio.",
    ],
  },
  {
    vi: [
      "Phát triển phần mềm và quản lý mã nguồn",
      "Dùng Git và GitHub để quản lý phiên bản, tổng hợp bài tập và lưu từng đồ án trong một kho riêng.",
    ],
    en: [
      "Software development and version control",
      "Used Git and GitHub to track changes, collect coursework and maintain a separate repository for each project.",
    ],
  },
] as const;

export const coursework = [
  {
    name: "BaiTap5_PTUDNMN",
    owner: academic,
    vi: "Phát triển ứng dụng với mã nguồn mở (TEE0421). Theo dõi giá Bitcoin và gửi cảnh báo qua Telegram với Docker Compose, Node-RED, Python/Flask và Grafana.",
    en: "Open Source Application Development (TEE0421). Bitcoin price monitoring and Telegram alerts with Docker Compose, Node-RED, Python/Flask and Grafana.",
  },
  {
    name: "BaiTapTieuLuan_KhoaHocDuLieu",
    owner: personal,
    vi: "Phân tích khám phá bộ dữ liệu TMDB 5000, phân cụm phim theo ngân sách và doanh thu bằng K-Means. Gợi ý phim theo nội dung bằng TF-IDF và độ tương đồng cosine.",
    en: "Explored the TMDB 5000 Movie Dataset, clustered films by budget and revenue with K-Means, and recommended movies using content-based filtering with TF-IDF and cosine similarity.",
  },
  {
    name: "TongHopBtapGitHub",
    owner: personal,
    vi: "Tổng hợp bài thực hành Docker, Django, WordPress và tự động đăng bài bằng n8n, cùng báo cáo ứng dụng di động trên MIT App Inventor.",
    en: "Docker, Django and WordPress exercises, automated publishing with n8n, and a mobile application report using MIT App Inventor.",
  },
] as const;

export const degree = {
  school: {
    vi: "Trường Đại học Kỹ thuật Công nghiệp – Đại học Thái Nguyên (TNUT)",
    en: "Thai Nguyen University of Technology – TNUT",
  },
  level: { vi: "Kỹ sư", en: "Engineer's Degree" },
  major: { vi: "Kỹ thuật Phần mềm", en: "Software Engineering" },
  specialization: {
    vi: "Chuyên ngành Máy tính",
    en: "Computer Specialization",
  },
  studentId: "K225480106076",
  gpa: "2.79 / 4.0",
  standing: { vi: "Khá", en: "Good Standing" },
  account: { vi: "GitHub học tập", en: "Academic GitHub" },
};
export const academicUrl = "https://github.com/" + academic;
export const repoUrl = (item: (typeof coursework)[number]) =>
  "https://github.com/" + item.owner + "/" + item.name;
