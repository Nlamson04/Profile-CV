import type { Text } from "./profile";
const bi = (vi: string, en: string): Text => ({ vi, en });
export const cases: Record<string, { constraint: Text; check: Text }> = {
  porsche: {
    constraint: bi(
      "Khi người xem đổi màu sơn rồi chuyển từ ngoại thất vào buồng lái, trạng thái xe cần được giữ nguyên. Một canvas dùng chung giúp camera đi qua các góc nhìn mà vẫn làm việc với cùng mô hình.",
      "A visitor can change the finish before moving into the cockpit. The same car state has to survive that transition. A shared canvas carries a single vehicle through the camera moves.",
    ),
    check: bi(
      "Đổi màu, mở một cửa rồi kéo ngược về góc toàn cảnh. Quan sát riêng cửa, màu sơn và đèn để phát hiện trạng thái nào bị đặt lại khi chuyển phần.",
      "Change the paint, open one door and reverse to the wide shot. Inspect door, paint and lights independently for unwanted resets.",
    ),
  },
  "dark-fantasy": {
    constraint: bi(
      "Có sáu chương nhưng chín vật thể kể chuyện. Nếu dùng số chương để đánh dấu nội dung đã đọc, hai món đồ trong cùng cảnh dễ bị tính thành một.",
      "Nine story objects share six chapters. Chapter numbers alone would collapse multiple discoveries in the same location into a single event.",
    ),
    check: bi(
      "Mở một mẩu truyện, đóng bằng bàn phím rồi quay lại chương trước. Thử chọn vật thể khác khi thay đổi chất lượng đồ họa để kiểm tra mối liên hệ giữa nội dung và vùng tương tác.",
      "Open a story, dismiss it with the keyboard and return to the previous chapter. Try another object at a different quality level to check its interactive region.",
    ),
  },
  aether: {
    constraint: bi(
      "Từ 49% đến 80% hành trình, độ sâu giữ ở 3.840 m nhưng câu chuyện vẫn chuyển từ đáy sâu sang buồng phát. Chỉ dựa vào số mét sẽ không chọn đúng chương.",
      "Depth stays at 3,840 metres between 49% and 80% of the journey, but the story moves from the seabed into the transmitter. Depth alone cannot determine the chapter.",
    ),
    check: bi(
      "Trong bản mô phỏng ở trang này, thử kéo qua mốc 62% rồi rê ngược lại. Tên chương phải đổi trong khi số mét đứng yên.",
      "In the simulation on this page, scrub past 62% and back again. Watch the chapter change while the depth stays constant.",
    ),
  },
  pho: {
    constraint: bi(
      "Mỗi cảnh có thời lượng và cách chuyển động riêng. Một giá trị cuộn chung phải được quy đổi thành tiến độ cục bộ để vệt sáng, cánh hoa và camera bắt đầu đúng lúc.",
      "Each scene has its own duration and movement. Overall scroll progress needs a local time coordinate for light trails, petals and camera movement.",
    ),
    check: bi(
      "Nhảy thẳng đến khu vườn từ mục lục, sau đó quay lại bằng cuộn chậm. So sánh vị trí camera và trạng thái nở hoa ở cùng một mốc.",
      "Jump straight to the garden from the index, then return by scrolling slowly. Compare camera position and bloom state at the same point.",
    ),
  },
  christmas: {
    constraint: bi(
      "Hoạt cảnh thay đổi theo nhịp cuộn, nhưng người nhận cần một tấm thiệp tĩnh có thể lưu lại. Phần xuất ảnh vì thế có bố cục Canvas riêng.",
      "The scene changes while scrolling, but the recipient needs a still postcard to keep. Export uses a dedicated Canvas composition.",
    ),
    check: bi(
      "Đi hết tám chặng, thử lời chúc có dấu và nhiều dòng, rồi mở lại tệp PNG. Kiểm tra độ rõ của chữ và khoảng cách đến mép thiệp trên màn hình nhỏ.",
      "Finish the eight stops, enter a multiline message with diacritics, then reopen the PNG. Check type clarity and margins on a small display.",
    ),
  },
  "spider-man": {
    constraint: bi(
      "Khi chuyển từ phần tử HTML sang không gian 3D, điểm nhìn có thể bị lệch nếu vị trí màn hình và camera không khớp nhau.",
      "The transition from HTML to a 3D world can drift when screen coordinates and the camera disagree.",
    ),
    check: bi(
      "Theo dõi một góc thẻ trước và sau điểm chuyển cảnh, sau đó đổi kích thước cửa sổ và kiểm tra lại vị trí đó.",
      "Track a card corner across the transition, then resize the viewport and check that point again.",
    ),
  },
  "ai-books": {
    constraint: bi(
      "Mỗi tờ có hai mặt. Cạnh gần gáy cần giữ nguyên vị trí khi lật để trang không trượt qua bìa sách.",
      "Each sheet has two sides. The bound edge should stay fixed during a turn to prevent the page sliding across the cover.",
    ),
    check: bi(
      "Lật tới rồi lật lui giữa hai trang có nội dung khác nhau. Kiểm tra thứ tự lớp, chiều chữ và vị trí gáy ở cả hai hướng.",
      "Turn forward and back between two different pages. Check stacking order, text orientation and the spine in both directions.",
    ),
  },
  tnut: {
    constraint: bi(
      "Một khách hàng có thể sở hữu nhiều tài khoản. Một tài khoản cần liên kết được với nhiều giao dịch mà không lặp lại toàn bộ thông tin cá nhân.",
      "One customer may own several accounts. Each account should link to multiple transactions without duplicating the full customer record.",
    ),
    check: bi(
      "Thử hai khách hàng trùng tên và một giao dịch tham chiếu mã tài khoản không tồn tại. Kiểm tra khóa chính và khóa ngoại thay vì đối chiếu theo tên.",
      "Test two customers with identical names and a transaction referencing a missing account. Check primary and foreign keys instead of matching by name.",
    ),
  },
};
