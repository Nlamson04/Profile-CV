import { coursework, subjects } from "./education";
export type Lang = "vi" | "en";
export type Text = Record<Lang, string>;
const bi = (vi: string, en: string): Text => ({ vi, en });
export type Runtime = { name: string; frameworks?: string[] };
export type Project = {
  slug: string;
  title: Text;
  category: Text;
  summary: Text;
  details: Text;
  tech: string[];
  images: string[];
  lottieSrc?: string;
  demoUrl?: string;
  repoUrl?: string;
};
const gallery = (slug: string, count: number) =>
  Array.from(
    { length: count },
    (_, i) => slug + "-" + String(i + 1).padStart(2, "0"),
  );
const cinema: Project = {
  slug: "cinema",
  title: bi("Hệ gợi ý phim TMDB", "TMDB movie recommender"),
  category: bi("Khoa học dữ liệu · TNUT", "Data science · TNUT"),
  summary: bi(
    "Ghép dữ liệu 4.803 phim, lập chỉ mục TF-IDF và tính độ tương đồng cosine. Xây dựng API Flask cho ba chế độ xếp hạng và phân cụm tài chính bằng K-Means.",
    "Joined 4,803 movies with credits, computed TF-IDF and cosine similarity, built three Flask ranking modes and clustered film finances with K-Means.",
  ),
  details: bi(
    "Mỗi phim được biểu diễn bằng tiêu đề, thể loại, từ khóa, đạo diễn, tối đa sáu diễn viên, tóm tắt và khẩu hiệu. Ma trận tương đồng được tính trước để API chỉ cần đọc một hàng, loại phim gốc và xếp lại điểm. Một nhánh riêng chia những phim có ngân sách và doanh thu dương thành ba cụm.",
    "Each film is represented by title, genres, keywords, director, up to six cast members, overview and tagline. Precomputing similarities lets Flask read one row, exclude the chosen title and rerank candidates. A separate analysis creates three clusters using positive budgets and revenue.",
  ),
  tech: ["Python", "pandas", "scikit-learn", "Flask"],
  images: ["cinema-01"],
};

const projects: Project[] = [
  {
    slug: "porsche",
    title: bi("Porsche 911 GT3 RS", "Porsche 911 GT3 RS"),
    category: bi("Trải nghiệm xe 3D", "Interactive 3D showroom"),
    summary: bi(
      "Đồng bộ camera với nhịp cuộn qua 5 phần trên một canvas WebGL. Cho phép đổi màu sơn, mở cửa và khám phá khoang lái.",
      "Synced camera movement with scrolling through five acts on one WebGL canvas. Built controls for paint finishes, doors and cockpit views.",
    ),
    details: bi(
      "Mô hình xe từ Blender được nạp bằng GLTFLoader với Draco và KTX2. Lenis và GSAP ScrollTrigger điều khiển chuyển động camera, còn React Three Fiber cập nhật bánh xe, đèn và cánh gió sau theo trạng thái của xe.",
      "The Blender model loads through GLTFLoader with Draco and KTX2. Lenis and GSAP ScrollTrigger drive the camera while React Three Fiber updates wheels, lights and the active rear wing.",
    ),
    tech: ["Next.js", "React Three Fiber", "GSAP", "Draco", "KTX2"],
    images: gallery("porsche", 5),
  },
  {
    slug: "dark-fantasy",
    title: bi("The Hollow Kingdom", "The Hollow Kingdom"),
    category: bi("Truyện kỳ ảo 3D", "Dark fantasy story"),
    summary: bi(
      "Dựng hành trình 6 chương với 9 mẩu truyện mở qua vật thể trong cảnh. Hỗ trợ điều hướng bằng chuột, cảm ứng và bàn phím.",
      "Built a six-chapter journey with nine lore entries unlocked through scene objects. Added scroll, touch and keyboard navigation.",
    ),
    details: bi(
      "Từ cổng thành đến bình minh cuối cùng, vị trí cuộn xác định chương và điểm chuyển cảnh. Người xem có thể chạm vào một chiếc đèn, vương miện hoặc dấu ấn để đọc câu chuyện gắn với nó. Cảnh có ba mức chất lượng đồ họa.",
      "From the city gate to the final dawn, scroll position determines the chapter and transition. Selecting a lantern, crown or seal opens its story. The renderer supports three quality levels.",
    ),
    tech: ["TypeScript", "Three.js", "WebGL", "Blender"],
    images: gallery("dark-fantasy", 7),
  },
  {
    slug: "aether",
    title: bi("AETHER · Đài tín hiệu cuối cùng", "AETHER · The Last Signal"),
    category: bi("Phim tương tác", "Interactive film"),
    summary: bi(
      "Lập trình hành trình 5 chương từ mặt biển xuống trạm phát. Dùng shader dựng sóng và sương, đồng bộ camera với độ sâu hiển thị.",
      "Programmed a five-chapter dive to a submerged transmitter. Used shaders for waves and fog and synced the camera with the depth display.",
    ),
    details: bi(
      "Tiến độ cuộn điều khiển nhịp của phao, xung sáng trên dây cáp và trình tự bật lõi phát. Người xem có thể cuộn ngược hoặc chọn thẳng một chương để theo dõi tín hiệu khi quay lại mặt biển.",
      "Scroll progress controls the buoy, pulses along the cable and the transmitter startup sequence. Viewers can rewind or jump to a chapter as the signal returns to the surface.",
    ),
    tech: ["React", "Three.js", "GLSL", "GSAP ScrollTrigger"],
    images: gallery("aether", 4),
  },
  {
    slug: "pho",
    title: bi("PHỔ · Vườn ánh sáng", "PHỔ · Garden of Light"),
    category: bi("Đồ họa tương tác", "Interactive graphics"),
    summary: bi(
      "Xây dựng 14 cảnh ánh sáng bằng hình học 3D và shader. Liên kết thao tác cuộn với quỹ đạo camera, vệt sáng và chuyển động nở hoa.",
      "Created 14 light scenes using procedural geometry and shaders. Connected scrolling to camera paths, light trails and a blooming flower.",
    ),
    details: bi(
      "Bảy dải quang phổ, dây đàn, mặt hồ và cực quang lần lượt xuất hiện theo nhịp cuộn. Mỗi cảnh có mốc riêng trong mục lục để người xem có thể quay lại một hiệu ứng bất kỳ.",
      "Seven spectral bands, harp strings, a lake and an aurora appear in sequence. Each scene has a dedicated position in the chapter menu so viewers can revisit individual effects.",
    ),
    tech: ["React", "TypeScript", "Three.js", "GLSL", "GSAP"],
    images: gallery("pho", 8),
  },
  {
    slug: "christmas",
    title: bi(
      "Christmas with You 2026 · Giáng sinh có em",
      "Christmas with You 2026",
    ),
    category: bi("Thiệp Giáng sinh 3D", "Interactive holiday card"),
    summary: bi(
      "Kết nối 8 chặng cuộn trong một ngôi làng 3D. Lập trình hộp quà có nắp mở, cây điều ước và tính năng xuất thiệp PNG.",
      "Connected eight scroll stops in a 3D village. Implemented an opening gift box, a wish tree and PNG postcard export.",
    ),
    details: bi(
      "Một bộ điều khiển chuyển vị trí cuộn thành tiến độ từng chặng. GSAP và Lenis đồng bộ cảnh với nội dung trên trang. Thiệp cuối hành trình được vẽ trên Canvas và có thể lưu trực tiếp từ trình duyệt.",
      "A shared controller maps page offsets to local scene progress. GSAP and Lenis coordinate the 3D world with page content. The final postcard is drawn on Canvas and can be saved directly from the browser.",
    ),
    tech: ["Three.js", "GSAP", "Lenis", "Blender", "Canvas"],
    images: gallery("christmas", 5),
  },
];

const otherProjects: Project[] = [
  {
    slug: "spider-man",
    title: bi("Spider-Man 3D", "Spider-Man 3D"),
    category: bi("Nguyên mẫu kể chuyện khi cuộn", "Scrollytelling prototype"),
    summary: bi(
      "Chuyển thẻ HTML vào không gian 3D với hiệu ứng chấm in và sóng quét LiDAR.",
      "DOM cards move into 3D space with a halftone lens and a LiDAR scan wave.",
    ),
    details: bi(
      "Thử nghiệm kết hợp hai nhịp khung hình và hiệu ứng thấu kính đa vũ trụ. Ảnh minh họa là hình mẫu tham khảo cho nhân vật.",
      "The prototype combines two animation frame rates with a multiverse lens shader. The illustration is a character reference.",
    ),
    tech: ["DOM → 3D", "GLSL", "LiDAR"],
    images: ["spider-man-01"],
  },
  {
    slug: "ai-books",
    title: bi("Bộ sách AI", "AI Books"),
    category: bi("Trưng bày tương tác", "Interactive showcase"),
    summary: bi(
      "Bốn cuốn sách giới thiệu Cursor, OpenAI Codex, Claude Code và Gemini.",
      "Four interactive books about Cursor, OpenAI Codex, Claude Code and Gemini.",
    ),
    details: bi(
      "Mỗi trang xoay quanh gáy sách như một bản lề. Chuyển động lật trang giúp người đọc khám phá từng công cụ ngay trong cùng một không gian.",
      "Each page pivots on a hinge at the spine. Turning the pages lets readers explore the four tools within the same scene.",
    ),
    tech: ["3D", "Hinged pages", "Interaction"],
    images: ["ai-books-01"],
  },
  {
    slug: "tnut",
    title: bi("Đồ án TNUT", "TNUT coursework"),
    category: bi("Học thuật", "Academic work"),
    summary: bi(
      "Ứng dụng Android trên thiết bị thật và cơ sở dữ liệu ngân hàng phân tán với năm bảng nghiệp vụ.",
      "An Android application tested on physical hardware and a distributed banking database with five business tables.",
    ),
    details: bi(
      "Trong môi trường SQL Server, SSMS và Docker, mình thiết kế năm bảng ChiNhanh, NhanVien, KhachHang, TaiKhoan và GiaoDich. Hình minh họa tập trung vào quan hệ giữa năm bảng. Trong học phần di động, mình trực tiếp cài và kiểm thử ứng dụng Android trên điện thoại.",
      "I designed five tables using SQL Server, SSMS and Docker. The diagram illustrates branches, employees, customers, accounts and transactions. In the mobile track, I installed and tested an Android app on a physical phone.",
    ),
    tech: ["SQL Server", "SSMS", "Docker", "Android"],
    images: ["tnut-01"],
  },
];
const runtimes: Runtime[] = [
  { name: "Python", frameworks: ["Flask"] },
  { name: "Java", frameworks: [] },
  { name: "Node.js", frameworks: [] },
];
const practice = [
  {
    type: "Independent",
    dates: "09/2026 – 12/2026",
    role: "Independent 3D Web & Creative Developer",
    scope: bi(
      "Dự án cá nhân và nghiên cứu độc lập",
      "Personal projects and independent R&D",
    ),
    entries: [
      {
        badge: "Independent",
        title: bi("Quy trình dựng cảnh", "Scene pipeline"),
        text: bi(
          "Kết hợp Three.js, React Three Fiber, GLSL và Lenis với Blender 4.2 và 5.3.1 qua Blender MCP. Viết script Windows để máy chủ cục bộ ở cổng 9876 khởi động và dừng cùng Blender.",
          "Connected Three.js, React Three Fiber, GLSL and Lenis to Blender 4.2 and 5.3.1 through Blender MCP. Wrote a Windows script to start and stop the local server on port 9876 with Blender.",
        ),
      },
      {
        badge: "Prototype",
        title: bi("Spider-Man 3D", "Spider-Man 3D"),
        text: bi(
          "Viết shader GLSL cho thấu kính halftone bám con trỏ và sóng quét LiDAR. Chuyển thẻ giao diện từ DOM vào cảnh 3D và phối hợp hai tốc độ khung hình.",
          "Wrote GLSL shaders for a pointer-driven halftone lens and LiDAR sweep. Transitioned DOM cards into a 3D scene with two animation frame rates.",
        ),
      },

      {
        badge: "Shipped",
        title: bi("christmas-web", "christmas-web"),
        text: bi(
          "Đưa bản production lên Vercel qua GitHub và GitHub Desktop. Sửa quy tắc .gitignore từng loại nhầm ảnh và âm thanh, sau đó kiểm tra lại tài nguyên trên bản đã phát hành.",
          "Deployed the production build to Vercel through GitHub and GitHub Desktop. Fixed .gitignore rules that excluded images and audio, then verified assets on the deployed build.",
        ),
      },
      {
        badge: "In Progress",
        title: bi(
          "Porsche, AI Books & Dark Fantasy",
          "Porsche, AI Books & Dark Fantasy",
        ),
        text: bi(
          "Hoàn thiện trang đánh giá xe Porsche 3D với vật liệu PBR và nén Draco, bộ bốn sách 3D lật theo bản lề về Cursor, Codex, Claude Code và Gemini, cùng Dark Fantasy War World dự kiến 12 chương.",
          "Developing a Porsche 3D review with PBR materials and Draco compression, four hinged 3D books covering Cursor, Codex, Claude Code and Gemini, and the planned 12-chapter Dark Fantasy War World.",
        ),
      },
    ],
  },
  {
    type: "Self-Hosted",
    dates: "05/2026 – 12/2026",
    role: "Self-Hosted Infrastructure & Backend Lab",
    scope: bi(
      "Máy tính Windows cá nhân · nlamson1301.id.vn",
      "Personal Windows PC · nlamson1301.id.vn",
    ),
    entries: [
      {
        badge: "Self-Hosted",
        title: bi("Hạ tầng dịch vụ", "Service infrastructure"),
        text: bi(
          "Tự vận hành cụm dịch vụ trên máy Windows vật lý. Viết cấu hình docker-compose.yml cho các container, làm việc với Kubernetes, Nginx, Node-RED, MySQL và phpMyAdmin.",
          "Operated a service stack on a physical Windows PC. Defined containers in docker-compose.yml and worked with Kubernetes, Nginx, Node-RED, MySQL and phpMyAdmin.",
        ),
      },
      {
        badge: "Self-Hosted",
        title: bi("Kết nối và quản trị", "Access and administration"),
        text: bi(
          "Truy cập cơ sở dữ liệu nội bộ qua Radmin VPN và quản trị bằng SQLTools, SSMS. Dùng Cloudflare Tunnel (cloudflared) để đưa dịch vụ lên tên miền nlamson1301.id.vn đăng ký tại P.A Việt Nam.",
          "Accessed internal databases through Radmin VPN using SQLTools and SSMS. Published services through Cloudflare Tunnel (cloudflared) at nlamson1301.id.vn, registered with P.A Vietnam.",
        ),
      },
    ],
  },
  {
    type: "Academic",
    dates: "05/2026 – 06/2026",
    role: "Academic Software Engineering Track",
    scope: bi(
      "Đồ án Kỹ thuật phần mềm · TNUT · K58KTPM",
      "Software engineering projects · TNUT · K58KTPM",
    ),
    entries: [
      {
        badge: "Coursework",
        title: bi("Cơ sở dữ liệu phân tán", "Distributed database"),
        text: bi(
          "Thiết kế lược đồ ngân hàng phân tán trên SQL Server, SSMS và Docker với năm bảng nghiệp vụ ChiNhanh, NhanVien, KhachHang, TaiKhoan và GiaoDich.",
          "Designed a distributed banking schema with SQL Server, SSMS and Docker, covering five tables named ChiNhanh, NhanVien, KhachHang, TaiKhoan and GiaoDich.",
        ),
      },
      {
        badge: "Coursework",
        title: bi("Khoa học dữ liệu", "Data science"),
        text: bi(
          "Hoàn thành hệ gợi ý phim từ 4.803 bản ghi TMDB. Sản xuất video demo có thuyết minh trên YouTube và viết tài liệu hướng dẫn trong README.md của kho mã nguồn.",
          "Built a recommender from 4,803 TMDB records, recorded a narrated YouTube demonstration and documented the project in its repository README.md.",
        ),
      },
      {
        badge: "Coursework",
        title: bi("Phát triển di động", "Mobile development"),
        text: bi(
          "Phát triển ứng dụng Android, cài đặt và kiểm thử trực tiếp trên thiết bị di động thật.",
          "Developed an Android application, installed it on a physical device and tested it there.",
        ),
      },
    ],
  },
] as const;
const workflow = [
  {
    name: "OpenAI Codex",
    use: bi(
      "Đọc mã, chia nhỏ thay đổi và rà soát bản sửa.",
      "Trace code, break down changes and review patches.",
    ),
  },
  {
    name: "GitHub Copilot",
    use: bi(
      "Gợi ý cách viết hàm ngay trong trình soạn thảo.",
      "Explore function implementations in the editor.",
    ),
  },
  {
    name: "Antigravity",
    use: bi(
      "Thử các cách triển khai cho nguyên mẫu mới.",
      "Explore implementation options for new prototypes.",
    ),
  },
  {
    name: "Blender MCP",
    use: bi(
      "Kết nối script với cảnh Blender và kiểm tra mô hình trước khi xuất.",
      "Connect scripts to Blender scenes and inspect models before export.",
    ),
  },
];
export const career = {
  positions: ["IT Generalist", "Backend Developer", "Data Engineer"],
  invitation: bi(
    "Nếu đội ngũ của bạn đang tuyển người hoặc có một ý tưởng muốn cùng thử, mình rất mong được trò chuyện.",
    "If your team is hiring or you have an idea you’d like to explore together, I’d love to hear from you.",
  ),
  lead: bi("Mình đang tìm cơ hội làm ", "I’m looking for a role as an "),
  or: bi(" hoặc ", " or "),
  approach: bi(
    "Mình muốn được thử sức với những vấn đề người dùng gặp hằng ngày, như một báo cáo sai số liệu hay một API phản hồi chậm. Mình sẽ chủ động tìm nguyên nhân, đề xuất cách sửa và học từ những góp ý của đồng đội khi cùng xem lại mã nguồn.",
    "I want to work on problems people face every day, like a report with the wrong figures or a slow API. I’ll investigate the cause, propose a fix and learn from my teammates’ feedback during code review.",
  ),
  goal: bi(
    "Mục tiêu của mình là trở thành kỹ sư mà đồng đội tin tưởng giao trọn một tính năng, từ buổi đầu lắng nghe người dùng đến khi tính năng chạy ổn định. Xa hơn, mình muốn có thể dìu dắt những bạn mới như mình hôm nay.",
    "My goal is to earn my team’s trust to take a feature from the first conversation with a user through to reliable operation in production. In time, I’d like to mentor others who are just starting out, as I am today.",
  ),
} as const;

function interest(l: Lang) {
  const [first, second, third] = career.positions;
  return career.lead[l] + first + ", " + second + career.or[l] + third + ".";
}
const direction = (l: Lang) =>
  [interest(l), career.approach[l], career.goal[l]].join(" ");
const target = career.positions.join(" · ");

const summary = bi(
  "Mình học Kỹ thuật phần mềm tại TNUT. Mình xây dựng hệ thống xử lý dữ liệu với Python và SQL, viết API bằng Flask, triển khai dịch vụ với Docker và phát triển web 3D bằng Three.js.",
  "I study software engineering at TNUT. I build data processing systems with Python and SQL, write APIs with Flask, deploy services with Docker and create 3D web experiences with Three.js.",
);
export const profile = {
  summary,
  practice,
  workflow,
  name: bi("Nguyễn Lam Sơn", "Nguyen Lam Son"),
  role: bi("IT Generalist", "IT Generalist"),
  targetLevel: bi(target, target),
  status: bi("Sẵn sàng trao đổi công việc", "Open to opportunities"),
  areas: bi(
    "Dữ liệu & AI · Phần mềm · Hạ tầng · Đồ họa 3D",
    "Data & AI · Software · Infrastructure · 3D graphics",
  ),
  intro: bi(
    "Mình là Nguyễn Lam Sơn, sinh viên Kỹ thuật phần mềm tại TNUT. Mình muốn hiểu cả đường đi của dữ liệu, từ lúc nhận một tệp CSV cho đến khi người dùng nhận được một gợi ý hữu ích.",
    "I’m Nguyen Lam Son, a software engineering student at TNUT. I like tracing a piece of data from the first CSV import to a recommendation someone can actually use.",
  ),
  focus: bi(
    "Ở đồ án gợi ý phim, câu hỏi khiến mình tò mò nhất là vì sao hai bộ phim trông chẳng liên quan lại đứng cạnh nhau. Lần theo kết quả từ API về ma trận tương đồng, mình có thể tách ảnh hưởng của nội dung, thể loại và độ phổ biến. Đó cũng là cách mình tiếp cận một lỗi phần mềm, bắt đầu từ điều người dùng thấy rồi kiểm tra từng bước xử lý.",
    "My favourite question in my movie recommender is why two seemingly unrelated films end up next to each other. Tracing the API response back to the similarity matrix lets me separate the effects of text, genre and popularity. I use a similar process to debug software, starting from the user’s experience and checking each step behind it.",
  ),
  direction: bi(direction("vi"), direction("en")),
  learning: [
    { title: bi("Chuyên môn và học phần", "Skills and coursework"), subjects },
    {
      title: bi(
        "Bài tập và đồ án tiêu biểu",
        "Selected assignments and projects",
      ),
      coursework,
    },
  ],
  resumeIntro: bi(
    summary.vi +
      " Mình muốn học từ những lần cùng đồng đội xem lại mã nguồn, dần phụ trách trọn một tính năng từ lúc tìm hiểu nhu cầu đến khi vận hành ổn định và sau này hướng dẫn người mới.",
    summary.en +
      " I want to learn through code review, earn my team’s trust to take a feature from discovery to production and eventually mentor new engineers.",
  ),
  university: bi(
    "Trường Đại học Kỹ thuật Công nghiệp Thái Nguyên",
    "Thai Nguyen University of Technology",
  ),
  course: bi(
    "Sinh viên Kỹ thuật Phần mềm / Công nghệ thông tin",
    "Software Engineering / Information Technology student",
  ),
  cohort: "K58KTPM",
  portrait: "/assets/portrait-surface.webp",
  portraitDrawing: "/assets/portrait-blueprint.webp",
  portraitReveal: "/assets/portrait-reveal.webp",
  domain: "https://nlamson1301.id.vn",
  email: "nguyenlamson1304@gmail.com",
  phone: "0984390621",
  showPhonePublic: true,
  showPhonePrint: true,
  github: "https://github.com/Nlamson04",
  linkedinUrl: undefined as string | undefined,
  runtimes,
  projects,
  cinema,
  otherProjects,
  skills: [
    {
      title: bi("AI & Học máy", "AI & Machine Learning"),
      body: bi(
        "pandas, scikit-learn, TF-IDF, độ tương đồng cosine, K-Means và phân tích dữ liệu phim TMDB.",
        "pandas, scikit-learn, TF-IDF, cosine similarity, K-Means and exploratory analysis of TMDB movie data.",
      ),
    },
    {
      title: bi("Web & Cơ sở dữ liệu", "Full-stack web & databases"),
      body: bi(
        "React, Next.js, TypeScript, Tailwind CSS, REST APIs, Node-RED, MySQL, SQL Server (SSMS), phpMyAdmin, thiết kế CSDL quan hệ và học phần Android.",
        "React, Next.js, TypeScript, Tailwind CSS, REST APIs, Node-RED, MySQL, SQL Server (SSMS), phpMyAdmin, relational database design and Android coursework.",
      ),
    },
    {
      title: bi("DevOps & Hạ tầng", "DevOps & Infrastructure"),
      body: bi(
        "Docker Compose, Kubernetes, Nginx, Radmin VPN, Cloudflare Tunnel, GitHub Desktop, Vercel.",
        "Docker Compose, Kubernetes, Nginx, Radmin VPN, Cloudflare Tunnel, GitHub Desktop, Vercel.",
      ),
    },
    {
      title: bi("3D tương tác", "Interactive 3D"),
      body: bi(
        "Blender (MCP), Draco, PBR, Three.js, React Three Fiber, GLSL Shaders, WebGPU, GSAP, Lenis, Lottie.",
        "Blender (MCP), Draco, PBR, Three.js, React Three Fiber, GLSL shaders, WebGPU, GSAP, Lenis, Lottie.",
      ),
    },
  ],
  competencies: [
    {
      title: bi("Lập trình", "Programming"),
      tools: ["Python", "Java", "Node.js", "TypeScript"],
      note: bi(
        "Xử lý dữ liệu bằng Python, lập trình ứng dụng Android và viết logic tương tác cho web bằng TypeScript.",
        "Data processing with Python, Android coursework and web interactions written in TypeScript.",
      ),
    },
    {
      title: bi("Giao diện web", "Frontend"),
      tools: ["React", "Next.js", "Tailwind CSS", "GSAP"],
      note: bi(
        "Xây dựng giao diện responsive, đồng bộ thao tác cuộn và camera 3D với GSAP ScrollTrigger và Lenis.",
        "Responsive interfaces that connect scrolling to a 3D camera using GSAP ScrollTrigger and Lenis.",
      ),
    },
    {
      title: bi("API & dữ liệu", "APIs & data"),
      tools: ["REST API", "MySQL", "SQL Server", "Node-RED"],
      note: bi(
        "Thiết kế quan hệ giữa khách hàng, tài khoản và giao dịch trong đồ án ngân hàng. Làm việc với SSMS và phpMyAdmin.",
        "Modelled customers, accounts and transactions for a banking assignment. Worked with SSMS and phpMyAdmin.",
      ),
    },
    {
      title: bi("Đồ họa tương tác", "Interactive graphics"),
      tools: ["Three.js", "R3F", "GLSL", "Blender"],
      note: bi(
        "Dựng cảnh WebGL, viết shader cho sóng biển và ánh sáng. Nạp mô hình và vật liệu PBR với Draco và KTX2.",
        "Built WebGL scenes with custom wave and lighting shaders. Loaded PBR models using Draco and KTX2.",
      ),
    },
    {
      title: bi("Triển khai", "Deployment"),
      tools: ["Docker", "Nginx", "Cloudflare", "Vercel"],
      note: bi(
        "Vận hành các dịch vụ trên máy Windows, kết nối qua Radmin VPN và Cloudflare Tunnel. Làm việc với Kubernetes và Docker Compose.",
        "Self-hosted services on Windows with Radmin VPN and Cloudflare Tunnel. Worked with Kubernetes and Docker Compose.",
      ),
    },
    {
      title: bi("Dữ liệu & học máy", "Data & ML"),
      tools: ["pandas", "scikit-learn", "TF-IDF", "K-Means"],
      note: bi(
        "Xây dựng bộ gợi ý phim bằng độ tương đồng cosine. Phân nhóm phim theo ngân sách và doanh thu để phân tích riêng.",
        "Built content recommendations with cosine similarity and clustered films by budget and revenue in a separate analysis.",
      ),
    },
  ],
  description: bi(
    "Nguyễn Lam Sơn · IT Generalist. Sinh viên Kỹ thuật phần mềm tại TNUT với kinh nghiệm dự án về dữ liệu, phát triển phần mềm và hạ tầng tự vận hành.",
    "Nguyen Lam Son · IT Generalist. TNUT software engineering student with practical projects in data, software and self-hosted infrastructure.",
  ),
};
export const labels = {
  practice: bi(
    "Kinh nghiệm thực chiến & nghiên cứu độc lập",
    "Experience & Engineering Practice",
  ),
  learning: bi(
    "Tự học và làm việc với AI",
    "Continuous learning & AI-assisted workflow",
  ),
  about: bi("Giới thiệu", "About"),
  skills: bi("Kỹ năng", "Skills"),
  projects: bi("Dự án", "Projects"),
  system: bi("Kiến trúc", "Architecture"),
  education: bi("Học vấn", "Education"),
  contact: bi("Liên hệ", "Contact"),
  cv: bi("Tải CV", "Download CV"),
  view: bi("Xem dự án", "View projects"),
  print: bi("In / Lưu PDF", "Print / Save PDF"),
  home: bi("Trang chủ", "Home"),
  menu: bi("Điều hướng", "Navigation"),
  close: bi("Đóng", "Close"),
  copy: bi("Sao chép", "Copy"),
  copied: bi("Đã sao chép", "Copied"),
  copyFail: bi(
    "Hãy chọn và sao chép thủ công",
    "Please select and copy manually",
  ),
  top: bi("Về đầu trang", "Back to top"),
  skip: bi("Đến nội dung chính", "Skip to content"),
  aboutHeading: bi("Về mình", "About me"),
  featured: bi("Dự án chọn lọc", "Selected work"),
  more: bi("Dự án khác", "More projects"),
  core: bi("Kỹ năng cốt lõi", "Core skills"),
  tooling: bi("Ngôn ngữ & môi trường chạy", "Languages & runtime"),
  inspect: bi("Kiến trúc AETHER", "Inside AETHER"),
  architectureLink: bi("Thử cách AETHER hoạt động", "Try the AETHER demo"),
  futureProjects: bi("Dự án tương lai", "Future projects"),
  messageAbout: bi("Trao đổi dự án tương lai", "Discuss a future project"),
  subject: bi("Trao đổi về", "Regarding"),
  write: bi("Soạn email", "Compose email"),
  projectChoice: bi("Chọn dự án tương lai", "Select a future project"),
  illustration: bi(
    "Minh họa quan hệ dữ liệu ngân hàng",
    "Illustrative banking data model",
  ),
  showMask: bi("Xem Spider-Man", "Reveal Spider-Man"),
  showPhoto: bi("Hiện chân dung", "Show portrait"),
  next: bi("Ảnh tiếp", "Next image"),
  prev: bi("Ảnh trước", "Previous image"),
  source: bi("Mã nguồn", "Source"),
  reference: bi("Ảnh tham khảo nhân vật", "Character reference"),
  mail: bi("Email", "Email"),
  tel: bi("Điện thoại", "Phone"),
  getInTouch: bi("Cùng làm việc", "Let’s work together"),
  availability: bi(
    interest("vi") + " " + career.invitation.vi,
    interest("en") + " " + career.invitation.en,
  ),
};
