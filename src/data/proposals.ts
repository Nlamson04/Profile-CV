type Notes = [
  title: string,
  goal: string,
  prototype: string,
  evaluation: string,
];
type Example = {
  min: number;
  max: number;
  initial: number;
  calculate: (x: number, vi: boolean) => string;
  vi: [label: string, context: string];
  en: [label: string, context: string];
};
export type Proposal = {
  slug: string;
  name: string;
  stack: string;
  vi: Notes;
  en: Notes;
  theory: { vi: string; en: string };
  example: Example;
};
export const proposals: Proposal[] = [
  {
    slug: "boardlens",
    name: "BoardLens",
    stack: "OpenCV · ONNX Runtime · Edge AI",
    vi: [
      "Kiểm lỗi bo mạch",
      "Một camera gắn trên bàn kiểm tra sẽ đánh dấu linh kiện bị thiếu hoặc đặt lệch. Kỹ thuật viên xem lại vùng nghi ngờ trên ảnh gốc trước khi quyết định.",
      "Chụp cùng một mẫu bo ở nhiều góc sáng, căn ảnh theo lỗ định vị và huấn luyện bộ phát hiện trên các bo đã gắn nhãn. Chạy mô hình ngay tại bàn kiểm tra.",
      "Tách tập thử theo lô sản xuất. Đếm số lỗi bỏ sót, số cảnh báo nhầm trên mỗi bo và thời gian xử lý một ảnh.",
    ],
    en: [
      "Circuit board inspection",
      "A bench camera could highlight missing or misaligned parts. A technician would review each flagged region on the original image.",
      "Collect boards under different lights, align images by mounting holes and train a detector on labelled components. Run inference on the inspection device.",
      "Split the test set by production batch. Track missed faults, false alarms per board and time per image.",
    ],
    theory: {
      vi: "Một linh kiện đúng loại vẫn có thể nằm sai vị trí. Sau khi căn hai ảnh, mình so phần giao của hai khung linh kiện với phần hợp của chúng (IoU). Ngưỡng càng cao càng dễ bắt lệch nhỏ, nhưng sai số từ góc chụp cũng dễ gây báo nhầm.",
      en: "A correct component can still be misplaced. After alignment, intersection over union (IoU) compares the overlap of two component boxes with their combined area. A high threshold catches small offsets but also amplifies camera alignment errors.",
    },
    example: {
      min: 0,
      max: 40,
      initial: 8,
      vi: [
        "Độ lệch ngang (px)",
        "Hai khung rộng 40 px, cùng chiều cao. IoU bằng phần rộng trùng nhau chia cho tổng bề rộng bao phủ.",
      ],
      en: [
        "Horizontal offset (px)",
        "Two 40 px boxes have equal height. IoU is the overlapping width divided by the total covered width.",
      ],
      calculate: (x) =>
        "IoU = (40 − " +
        x +
        ") / (40 + " +
        x +
        ") = " +
        ((40 - x) / (40 + x)).toFixed(2),
    },
  },
  {
    slug: "forest-echo",
    name: "Forest Echo",
    stack: "Audio ML · TinyML · LoRa",
    vi: [
      "Nghe rừng khi mất mạng",
      "Một trạm thu âm chạy pin sẽ phân biệt tiếng cưa máy với gió và mưa. Trạm chỉ gửi thời gian và loại tín hiệu để người trực kiểm tra lại.",
      "Đổi các đoạn âm thanh ngắn thành phổ mel, thử mô hình nhỏ đã lượng tử hóa trên thiết bị và lưu hàng đợi sự kiện khi mất sóng.",
      "Thử ở khu vực chưa xuất hiện trong dữ liệu huấn luyện. Đo số cảnh báo sai mỗi đêm, tỷ lệ bỏ sót và mức tiêu thụ pin.",
    ],
    en: [
      "Offline forest listening",
      "A battery-powered acoustic station could distinguish chainsaws from wind and rain, sending a timestamp and event type for review.",
      "Convert short clips to mel spectrograms, test a quantized model on-device and queue events during outages.",
      "Test in a previously unseen location. Track false alarms per night, missed events and battery use.",
    ],
    theory: {
      vi: "Phổ mel biểu diễn năng lượng âm thanh theo thời gian và dải tần. Mô hình tìm các vệt âm kéo dài thay vì chỉ đo âm lượng. Yêu cầu nhiều cửa sổ liên tiếp cùng nhận ra tín hiệu giúp lọc tiếng động ngắn nhưng làm cảnh báo đến muộn hơn.",
      en: "A mel spectrogram tracks energy across time and frequency bands. A classifier can look for persistent patterns instead of loudness alone. Requiring consecutive matches filters out brief noise at the cost of a slower alert.",
    },
    example: {
      min: 1,
      max: 8,
      initial: 3,
      vi: [
        "Số lần nhận diện liên tiếp",
        "Mỗi cửa sổ dài một giây, bắt đầu cách nhau nửa giây. Đây là thời gian thu âm tối thiểu, chưa tính xử lý và truyền tin.",
      ],
      en: [
        "Consecutive matches",
        "One-second windows start half a second apart. This gives the minimum recording time before processing and transmission.",
      ],
      calculate: (x) =>
        "t = 1 + (" +
        x +
        " − 1) × 0.5 = " +
        (1 + (x - 1) * 0.5).toFixed(1) +
        " s",
    },
  },
  {
    slug: "manual-ai",
    name: "Manual AI",
    stack: "OCR · RAG · Local LLM",
    vi: [
      "Tra cứu sổ tay kỹ thuật",
      "Người bảo trì sẽ nhập mã lỗi để tìm đúng trang hướng dẫn ngay cả khi xưởng mất mạng. Mỗi câu trả lời cần kèm đoạn trích và số trang.",
      "Nhận dạng văn bản trên bản quét, giữ mã thiết bị và số trang. Kết hợp tìm từ khóa chính xác với tìm theo nghĩa, sau đó trả lời bằng mô hình cục bộ.",
      "So đáp án với bộ câu hỏi đã đối chiếu thủ công. Kiểm tra trích dẫn có đúng trang và hệ thống có từ chối khi thiếu căn cứ.",
    ],
    en: [
      "Technical manual search",
      "A technician could look up a fault code offline and receive the supporting passage and page number from the relevant manual.",
      "Run OCR on scans, preserve model identifiers and pages, then combine exact keyword search with semantic retrieval and a local language model.",
      "Check against manually verified answers, measure citation accuracy and test whether the system abstains when evidence is missing.",
    ],
    theory: {
      vi: "Mã lỗi cần khớp từng ký tự, còn mô tả triệu chứng có thể dùng nhiều từ đồng nghĩa. Sau khi lọc đúng đời máy, mình kết hợp thứ hạng từ khóa với thứ hạng ngữ nghĩa bằng tổng nghịch đảo thứ hạng (RRF). Đoạn tìm được phải chứa căn cứ cho câu trả lời.",
      en: "Fault codes need exact matches while symptom descriptions vary. After filtering by model, reciprocal rank fusion (RRF) combines keyword and semantic ranks without assuming their raw scores share a scale. Retrieved passages must support the answer.",
    },
    example: {
      min: 1,
      max: 40,
      initial: 7,
      vi: [
        "Thứ hạng theo ngữ nghĩa",
        "Đoạn trích đứng thứ hai khi tìm theo từ khóa. Với hằng số 60, thứ hạng ngữ nghĩa càng thấp trong danh sách thì điểm hợp nhất càng giảm.",
      ],
      en: [
        "Semantic rank",
        "A passage ranks second in keyword search. With a smoothing constant of 60, moving down the semantic list reduces its combined score.",
      ],
      calculate: (x) =>
        "RRF = 1/62 + 1/" +
        (60 + x) +
        " = " +
        (1 / 62 + 1 / (60 + x)).toFixed(4),
    },
  },
  {
    slug: "pulseops",
    name: "PulseOps",
    stack: "Prometheus · Python · Isolation Forest",
    vi: [
      "Cảnh báo sự cố máy chủ",
      "Trên máy chủ cá nhân, một đợt sao lưu có thể khiến CPU tăng cao mỗi tối. Mình muốn tìm những lúc người dùng thực sự phải chờ lâu, kể cả khi CPU còn rảnh.",
      "Gom độ trễ p95, số lỗi và mức dùng bộ nhớ theo phút. Gắn mốc triển khai, sao lưu và khởi động lại. So sánh ngưỡng theo giờ với Isolation Forest trên cùng chuỗi sự kiện.",
      "Phát lại nhật ký theo thứ tự thời gian. Đo số phút từ lúc sự cố bắt đầu tới cảnh báo đầu tiên, số sự cố bỏ sót và số lần báo nhầm mỗi ngày.",
    ],
    en: [
      "Server anomaly detection",
      "A nightly backup can push CPU use up without slowing anyone down. I want to catch the opposite case too, when requests stall while the CPU is idle.",
      "Aggregate p95 latency, errors and memory use by minute. Mark deploys, backups and restarts. Compare an hourly threshold with Isolation Forest on the same events.",
      "Replay logs chronologically. Measure time to first alert, missed incidents and false alarms per day.",
    ],
    theory: {
      vi: "Trung vị và độ lệch tuyệt đối trung vị (MAD) mô tả mức trễ thường gặp trong cùng khung giờ. Một vài đỉnh ngắn ít kéo lệch hai mốc này. Isolation Forest bổ sung khả năng tìm những tổ hợp bất thường của nhiều chỉ số bằng số lần chia cần để tách một điểm khỏi phần còn lại.",
      en: "The median and median absolute deviation (MAD) describe a typical hour while limiting the influence of isolated spikes. Isolation Forest complements this baseline by identifying combinations of metrics that take unusually few random splits to isolate.",
    },
    example: {
      min: 50,
      max: 450,
      initial: 225,
      vi: [
        "Độ trễ p95 (ms)",
        "Nếu trung vị là 120 ms và MAD là 15 ms, độ lệch tuyệt đối chia cho MAD cho biết mức chênh theo đơn vị MAD. Khi MAD bằng 0 cần dùng một ngưỡng tuyệt đối riêng.",
      ],
      en: [
        "p95 latency (ms)",
        "With a median of 120 ms and MAD of 15 ms, divide absolute deviation by MAD. When MAD is zero, use a separate absolute threshold.",
      ],
      calculate: (x) =>
        "|" +
        x +
        " − 120| / 15 = " +
        (Math.abs(x - 120) / 15).toFixed(1) +
        " MAD",
    },
  },
  {
    slug: "stockflow",
    name: "StockFlow",
    stack: "SQL · LightGBM · Quantile regression",
    vi: [
      "Dự báo nhu cầu nhập kho",
      "Một cửa hàng linh kiện cần biết lúc nào nên đặt thêm hàng trong thời gian chờ nhà cung cấp giao. Mỗi mã hàng có nhịp bán và rủi ro tồn kho khác nhau.",
      "Ghép đơn hàng, ngày hết hàng, khuyến mãi và thời gian giao thực tế. So dự báo theo cùng thứ trong tuần với mô hình cây dự báo phân vị. Đánh dấu ngày không có hàng để tránh hiểu nhầm là không có nhu cầu.",
      "Lùi mốc dự báo qua nhiều tuần và chỉ dùng thông tin đã có ở mỗi mốc. So số ngày hết hàng, lượng tồn trung bình và chi phí giữ hàng giữa hai chính sách.",
    ],
    en: [
      "Forecasting restocks",
      "A parts shop needs to know when to reorder before the next delivery. Each part sells at a different pace and has its own cost of excess stock.",
      "Join sales, stockouts, promotions and delivery times. Compare a weekday baseline against boosted trees trained for quantiles. Flag stockouts to distinguish unavailable items from lack of demand.",
      "Walk the forecast date forward week by week using only information available then. Compare days out of stock, average inventory and holding costs.",
    ],
    theory: {
      vi: "Điểm đặt hàng lại phụ thuộc vào nhu cầu trong thời gian chờ giao. Mô hình phân vị có thể ước lượng trực tiếp một mức nhu cầu cao để dự phòng biến động. Mức phân vị nên phản ánh chi phí hết hàng so với chi phí giữ thêm một đơn vị trong kho.",
      en: "The reorder point depends on demand during lead time. Quantile regression can directly estimate a high demand level as a buffer. The chosen quantile should reflect the cost of a shortage relative to carrying another unit.",
    },
    example: {
      min: 1,
      max: 21,
      initial: 5,
      vi: [
        "Số ngày chờ giao",
        "Với cách tính cơ bản, nếu bán 12 món mỗi ngày và dự phòng 20 món, cần đặt hàng khi vị thế tồn kho chạm mức dưới đây. Đây là mốc để so với dự báo phân vị.",
      ],
      en: [
        "Lead time in days",
        "With 12 units sold per day and 20 units of safety stock, reorder when the inventory position reaches the level below. Use this simple rule as a baseline for quantile forecasts.",
      ],
      calculate: (x, vi) =>
        "12 × " + x + " + 20 = " + (12 * x + 20) + (vi ? " món" : " units"),
    },
  },
  {
    slug: "motorsense",
    name: "MotorSense",
    stack: "Accelerometer · FFT · Edge ML",
    vi: [
      "Theo dõi độ rung động cơ",
      "Kỹ thuật viên cần biết máy nào có tiếng rung khác thường để ưu tiên kiểm tra. Một cảm biến gia tốc ghi lại từng nhịp rung cùng tốc độ trục và mức tải.",
      "Thu tín hiệu từ mô hình động cơ trong phòng thực hành. Chia theo tốc độ và tải, tính năng lượng từng dải tần và độ rung hiệu dụng. Dùng mô hình một lớp học trạng thái bình thường của từng máy.",
      "Giữ riêng toàn bộ phiên chạy để thử, tránh đưa hai đoạn tín hiệu chồng lấn vào hai tập. So cảnh báo với nhật ký kiểm tra máy và đếm báo nhầm theo giờ vận hành.",
    ],
    en: [
      "Motor vibration monitoring",
      "A technician needs to know which machine sounds unusual and deserves inspection first. An accelerometer records vibrations alongside shaft speed and load.",
      "Record a lab motor at different speeds and loads. Calculate band energy and RMS acceleration. Train a one-class model on normal runs for each motor.",
      "Hold out entire runs so overlapping windows cannot appear on both sides of the split. Match alerts to inspection logs and count false alarms per operating hour.",
    ],
    theory: {
      vi: "Biến đổi Fourier nhanh (FFT) tách tín hiệu thành các thành phần tần số. Khi trục quay nhanh hơn, đỉnh phổ do chuyển động quay cũng dịch theo. So năng lượng tại các bội số của tần số trục giúp phân biệt thay đổi tốc độ với rung lạ, nhưng riêng một đỉnh phổ chưa đủ để kết luận nguyên nhân.",
      en: "The fast Fourier transform (FFT) separates a signal into frequencies. A rotation-related peak shifts when shaft speed changes. Tracking energy at multiples of the shaft frequency helps separate speed changes from unusual vibration. One peak alone cannot diagnose the cause.",
    },
    example: {
      min: 600,
      max: 3600,
      initial: 1500,
      vi: [
        "Tốc độ trục (RPM)",
        "Một vòng tạo một chu kỳ ở tần số cơ bản. Đổi vòng mỗi phút sang vòng mỗi giây để tìm vị trí dự kiến trên phổ.",
      ],
      en: [
        "Shaft speed (RPM)",
        "One revolution corresponds to one cycle at the fundamental frequency. Convert revolutions per minute to cycles per second to locate the expected spectral peak.",
      ],
      calculate: (x) => "f = " + x + " / 60 = " + (x / 60).toFixed(1) + " Hz",
    },
  },
];
