import type { Text } from "@/data/profile";
const bi = (vi: string, en: string): Text => ({ vi, en });

export const skills = [
  [
    bi("Từ tệp CSV đến API", "From a CSV to an API"),
    bi(
      "Một dòng trong tệp phim có thể chứa cả danh sách thể loại, từ khóa và diễn viên. Trong đồ án TMDB, mình ghép bản ghi theo mã phim, tách các trường JSON rồi chọn những thuộc tính có ích để so sánh nội dung.",
      "A single movie record can contain lists of genres, keywords and cast members. For TMDB I joined records by film ID, unpacked JSON fields and selected the attributes that help compare plots.",
    ),
    bi(
      "Nếu một phim thiếu tóm tắt, tên đạo diễn và thể loại vẫn có thể đóng góp vào kết quả. Mình muốn biết trường nào bị thiếu trước khi thay đổi cách tính điểm.",
      "A title without a synopsis may still share a director or genre with another film. I want to know which fields are missing before changing the scoring rule.",
    ),
  ],
  [
    bi("Giữ trạng thái khi đổi góc nhìn", "Keeping state across viewpoints"),
    bi(
      "Trong phòng làm việc này, một lần chọn dự án làm thay đổi cả hình trên màn hình 3D và phần mô tả. Cả hai cùng đọc một lựa chọn để tránh trường hợp tên dự án đã đổi nhưng người xem vẫn thấy ảnh cũ.",
      "In this room, selecting a project updates both the monitor and the description. Both read one selection so that a title and its preview stay together.",
    ),
    bi(
      "Một tình huống đáng thử là cuộn đến giữa đoạn dài rồi đổi ngôn ngữ. Chữ có thể dài hơn, nhưng các nút chuyển mục vẫn cần nằm trong tầm tay trên màn hình nhỏ.",
      "Try switching languages halfway through a long explanation. The text can grow, but the next and previous buttons should remain reachable on a phone.",
    ),
  ],
  [
    bi("Bắt đầu từ quan hệ dữ liệu", "Starting with relationships"),
    bi(
      "Ở đồ án ngân hàng, một khách hàng có thể sở hữu nhiều tài khoản. Mã tài khoản cho phép truy ngược từ giao dịch về đúng người sở hữu, kể cả khi hai khách hàng trùng tên.",
      "In the banking assignment, a customer can have several accounts. The account ID lets a transaction be traced back to its owner, even if two customers share a name.",
    ),
    bi(
      "Với API gợi ý phim, câu hỏi lại là khi nào nên tính toán. Ma trận điểm được chuẩn bị trước để mỗi yêu cầu chỉ đọc hàng tương ứng rồi xếp lại các ứng viên.",
      "My recommender API raised a different question about when to do the work. Precomputing similarity means a request reads a single row and reranks its candidates.",
    ),
  ],
  [
    bi("Từ Blender đến trình duyệt", "From Blender to the browser"),
    bi(
      "Với mô hình Porsche, Draco xử lý hình học còn KTX2 dành cho ảnh vật liệu. Hai phần có thể phát sinh lỗi riêng. Nếu hình dáng xe đúng nhưng lớp sơn sai, mình sẽ kiểm tra bản đồ vật liệu và ánh sáng trước.",
      "On the Porsche model, Draco handles geometry and KTX2 handles textures. When the silhouette looks right but the finish is off, I would inspect texture maps and lighting first.",
    ),
    bi(
      "Trong AETHER, độ sâu là giá trị chung cho cảnh và số mét hiển thị. Tách phép tính này ra giúp đối chiếu từng mốc cuộn trước khi chỉnh màu nước và sương.",
      "In AETHER, the scene and the depth readout share a depth value. Isolating that calculation lets me check each scroll boundary before tuning the water and fog.",
    ),
  ],
  [
    bi("Lần theo một tài nguyên bị mất", "Tracing a missing asset"),
    bi(
      "Với christmas-web, ảnh và âm thanh vẫn có trên máy cá nhân nhưng biến mất khi phát hành. Mình lần từ tệp bị thiếu trên Vercel về danh sách tệp Git theo dõi, rồi sửa quy tắc trong .gitignore.",
      "On christmas-web, local images and audio disappeared after deployment. I traced the missing files on Vercel back to the files Git tracked, then corrected the ignore rules.",
    ),
    bi(
      "Điều đáng giữ lại từ lần sửa đó là kiểm tra đúng bản người dùng mở. Một trang tải được HTML vẫn có thể thiếu nhạc, ảnh hoặc dữ liệu cần cho bước tương tác tiếp theo.",
      "That fix taught me to inspect the same build visitors use. A page can serve its HTML while still missing audio, images or the data needed for the next interaction.",
    ),
  ],
  [
    bi("Hai câu hỏi từ một tập phim", "Two questions from the same films"),
    bi(
      "TF-IDF giúp mình biểu diễn nội dung để tìm phim có mô tả gần nhau. Khi thêm đạo diễn, thể loại hoặc độ phổ biến vào công thức, thứ tự có thể đổi dù dữ liệu ban đầu vẫn giữ nguyên.",
      "I use TF-IDF to represent movie descriptions. Adding director, genre or popularity to a ranking rule can change the ordering even with identical source data.",
    ),
    bi(
      "Ở nhánh phân tích tài chính, mình chỉ lấy những phim có ngân sách và doanh thu dương rồi dùng K-Means chia thành ba cụm. Kết quả này phục vụ phân tích tài chính riêng.",
      "For the financial analysis I kept films with positive budgets and revenue, then formed three K-Means clusters. That analysis is separate from the title recommendations.",
    ),
  ],
];
export const jobs = [
  bi(
    "Mình phụ trách cả phần dựng tài nguyên, viết tương tác và đưa sản phẩm lên trình duyệt. Điểm mình theo dõi xuyên suốt là liệu người dùng có thể quay lại một cảnh, đổi thiết bị hoặc tải lại trang mà vẫn hiểu cách tiếp tục.",
    "My independent work spans asset preparation, interaction code and deployment. I pay attention to what happens when someone revisits a scene, switches devices or reloads a page.",
  ),
  bi(
    "Tự vận hành dịch vụ giúp mình hiểu một yêu cầu đi qua những đâu. Khi giao diện không lấy được dữ liệu, mình có thể bắt đầu ở địa chỉ người dùng truy cập, lần về tiến trình phục vụ và kiểm tra kết nối tới cơ sở dữ liệu.",
    "Running services at home lets me follow a request from a public address to the serving process and its database connection. Each point offers a place to investigate when the UI is missing data.",
  ),
  bi(
    "Ba đồ án cho mình ba góc nhìn về cùng một vấn đề. Lược đồ quyết định cách lưu dữ liệu, thuật toán quyết định cách khai thác dữ liệu, còn màn hình điện thoại là nơi mình nhìn thấy người dùng có thực hiện được thao tác hay không.",
    "The three assignments gave me three perspectives on data. Schemas define its storage, algorithms determine how to use it, and a phone screen reveals whether a user can actually complete a task.",
  ),
];
export const learning = [
  [
    bi("Từ lược đồ đến truy vấn", "From schema to query"),
    bi(
      "Nếu cần xem lịch sử giao dịch của một khách hàng, mình phải tìm tất cả tài khoản của người đó rồi mới tra giao dịch. Ví dụ này giúp mình nhìn ra vì sao một khóa ngoại đặt sai chỗ có thể khiến báo cáo bỏ sót cả một tài khoản.",
      "A customer statement starts with all of that customer’s accounts, then the transactions for each account. This exercise shows how a misplaced foreign key can leave a whole account out of a report.",
    ),
    bi(
      "Với đồ án gợi ý phim, mình viết README và thu video demo có thuyết minh. Phần khó khi trình bày là giải thích được vì sao cùng một đầu vào lại có ba danh sách đề xuất khác nhau.",
      "For the movie recommender, I wrote the README and recorded a narrated demo. The challenge was explaining why the same input produces three different lists.",
    ),
  ],
  [
    bi("Bài tập tự đặt ra", "A question for independent study"),
    bi(
      "Nếu cuộn lùi từ đáy biển, điểm chuyển chương có còn khớp với độ sâu hiển thị không? Ở AETHER, mình có thể đặt tiến độ ngay trước và sau từng mốc, sau đó so kết quả số với khung cảnh tương ứng.",
      "When scrolling back from the seabed, do the chapter boundaries still match the depth display? In AETHER I can place progress just before and after each boundary and compare the values to their scenes.",
    ),
    bi(
      "Mình cũng dùng Blender MCP trên Windows để nối công đoạn dựng hình với kiểm tra trên web. Script khởi động và đóng máy chủ cục bộ theo vòng đời Blender giúp giảm thao tác lặp khi đổi phiên làm việc.",
      "I also use Blender MCP on Windows to connect asset creation with browser checks. A script starts and stops the local server with Blender to reduce setup between sessions.",
    ),
  ],
];
export const infrastructure = [
  [
    bi("Một yêu cầu đi qua đâu?", "Following a request"),
    bi(
      "Nginx là điểm mình kiểm tra khi cần xác định yêu cầu đang được chuyển tới dịch vụ nào. Node-RED giúp mình nhìn luồng xử lý theo từng bước. Với dữ liệu quan hệ, mình dùng MySQL và xem cấu trúc bảng qua phpMyAdmin.",
      "I check Nginx to identify the service receiving a request. Node-RED helps me examine each processing step. For relational data I use MySQL and inspect the table structure in phpMyAdmin.",
    ),
    bi(
      "Một bài thử hữu ích là gọi cùng một chức năng ở hai nơi, trực tiếp tại dịch vụ và qua Nginx. Nếu hai phản hồi khác nhau, phạm vi cần kiểm tra thu hẹp về phần định tuyến và cấu hình cổng.",
      "A useful test is to call a function directly and then through Nginx. If the responses differ, I can narrow the investigation to routing and port settings.",
    ),
  ],
  [
    bi("Tách hai đường truy cập", "Two access paths"),
    bi(
      "Khi quản trị dữ liệu, mình kết nối qua Radmin VPN và làm việc với SQLTools hoặc SSMS. Khi cần chia sẻ một dịch vụ chạy trên máy cá nhân, mình dùng tên miền riêng và Cloudflare Tunnel.",
      "For database administration I connect through Radmin VPN and use SQLTools or SSMS. To share a service running on my own machine I use my domain and Cloudflare Tunnel.",
    ),
    bi(
      "Nếu tên miền không trả về trang mong đợi, mình sẽ đối chiếu phản hồi ngay trên máy chủ với phản hồi qua tên miền. Nếu chỉ thao tác đọc dữ liệu gặp lỗi, bước tiếp theo là kiểm tra kết nối của ứng dụng đến đúng cơ sở dữ liệu.",
      "If the domain returns an unexpected page, I would compare the local response with the response through the domain. If only data reads fail, I would check which database the application is reaching.",
    ),
  ],
];
export const workflow = [
  [
    bi("Khoanh vùng trước khi sửa", "Scoping a change"),
    bi(
      "Với lỗi cuộn trong phòng 3D, có ba nơi cần phân biệt. Trình duyệt nhận thao tác, giao diện chọn mục và camera di chuyển đến đồ vật. Mình có thể nhờ Codex lần theo từng bước rồi xem phần mã thực sự cần đổi.",
      "A scroll issue in this room can involve the input event, the selected section or the camera move. I can use Codex to trace these steps and review which code needs to change.",
    ),
    bi(
      "Điều mình kiểm tra sau cùng là hành vi quan sát được. Một lần vuốt chỉ nên mở một mục, cuộn đoạn văn dài phải giữ nguyên cảnh và phím Escape phải đưa camera về toàn phòng.",
      "I verify the visible result. A swipe should advance one stop, scrolling long text should keep the view in place, and Escape should return to the room.",
    ),
  ],
  [
    bi(
      "Kiểm tra hàm bằng ví dụ nhỏ",
      "Checking a function with small examples",
    ),
    bi(
      "Khi nhận gợi ý cho một hàm xử lý dữ liệu, mình đọc lại kiểu đầu vào và điều kiện trả kết quả. Chẳng hạn, một phép ghép theo tên có thể trông hợp lý cho đến khi xuất hiện hai bộ phim trùng tên.",
      "For a suggested data function, I review its input types and output conditions. Joining records by title can seem reasonable until two films share a name.",
    ),
    bi(
      "Các trường hợp mình muốn thử gồm một mã phim hợp lệ, một bản ghi thiếu mô tả và hai phim cùng tên khác năm. Mục tiêu là giữ đúng định danh xuyên suốt quá trình xử lý.",
      "I would try a valid film ID, a missing synopsis and two films with the same title from different years. The aim is to preserve identity throughout the pipeline.",
    ),
  ],
  [
    bi("So sánh hai nguyên mẫu", "Comparing two prototypes"),
    bi(
      "Mình dùng nguyên mẫu để trả lời một câu hỏi cụ thể. Chẳng hạn, ở màn hình hẹp, phần mô tả dự án nên xuất hiện dưới mô hình hay mở rộng thành khung đọc riêng?",
      "A prototype helps me answer a specific question. On a narrow phone, for instance, should project notes stay under the model or expand into a reading view?",
    ),
    bi(
      "Để so sánh công bằng, mình sẽ giữ nguyên nội dung, ảnh và kích thước màn hình. Sau đó mình thử đọc tới cuối bài, đổi dự án và quay lại toàn cảnh bằng một tay.",
      "For a fair comparison I would keep the text, imagery and screen size identical. Then I would read to the end, change projects and return to the room with one hand.",
    ),
  ],
  [
    bi(
      "Nối công cụ với quy trình dựng hình",
      "Connecting tools to the asset pipeline",
    ),
    bi(
      "Mình viết script Windows để bật máy chủ cục bộ ở cổng 9876 khi Blender mở và đóng theo phiên làm việc. Cách tổ chức này giúp mình lặp lại bước kết nối khi chuyển giữa các cảnh.",
      "I wrote a Windows script that starts the local server on port 9876 with Blender and closes it when the session ends. This makes the connection step repeatable across scenes.",
    ),
    bi(
      "Với một cuốn sách 3D, mình quan tâm nhất đến trục xoay. Một tờ giấy có thể đúng hình dáng khi nằm yên nhưng rời khỏi gáy ngay khi lật. Vì vậy cần xem chuyển động ở cả hai chiều.",
      "For a 3D book I pay particular attention to the pivot. A page can look correct at rest but slip away from the spine when it turns. I check motion in both directions.",
    ),
  ],
];
export const movieCase = {
  constraint: bi(
    "Hai phim có thể cùng thể loại nhưng khác hẳn nội dung. Trộn thêm độ phổ biến vào điểm xếp hạng cũng có thể đẩy một phim quen thuộc lên đầu. Mình cần nhìn thấy tác động của từng lựa chọn.",
    "Sharing a genre does not guarantee similar stories. Popularity can also move a familiar title to the top. I need to see the effect of each scoring rule.",
  ),
  check: bi(
    "Giữ nguyên phim gốc, đổi từng phương pháp rồi đối chiếu năm kết quả đầu. Kiểm tra xem phim gốc có bị đề xuất lại và lý do nào khiến vị trí đầu thay đổi.",
    "Keep the input film fixed, switch methods and compare the first five results. Check for self-recommendations and investigate any change at the top.",
  ),
};
