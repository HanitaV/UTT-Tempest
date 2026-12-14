# UTT Tempest — Ngân hàng 370 câu hỏi Triết học Mác-Lênin (Có đáp án)

Website ôn thi trắc nghiệm **UTT Tempest** được xây dựng từ 81 trang ảnh gốc (tổng cộng **370 câu hỏi trắc nghiệm**) và đã điền đầy đủ đáp án đối chiếu trực tiếp theo *Giáo Trình Triết Học Mác - Lênin 2021 Dành Cho Sinh Viên Đại Học*.

- **Website học trực tuyến:** https://hanitav.github.io/UTT-Tempest/
- **Bản PDF gộp 370 câu (77 trang A4):** [UTT-Tempest-370-Cau-Triet-Hoc-Mac-Lenin.pdf](./UTT-Tempest-370-Cau-Triet-Hoc-Mac-Lenin.pdf)

> 🏆 **Đồng hành cùng Đội UTT.Tempest (UV21 · Khoa CNTT) tại UTT Award 2026 — ⏰ Hạn chót: 00:00 ngày 16/12/2026**
> Nếu bộ 370 câu ôn thi miễn phí này hữu ích, hãy dành 5 giây ủng hộ 1 lượt bình chọn tại:
> **https://award.utt.edu.vn/ung-vien/doi-utt-tempest-uv21**

## Tính năng Website UTT Tempest

- **Luyện tập theo Chương:** Chấm điểm tức thì, đối chiếu chính xác số trang Giáo trình 2021, hỗ trợ phím tắt (`1-4` chọn đáp án, `Enter`/`→` câu tiếp, `S` gắn sao), bản đồ câu hỏi và trộn ngẫu nhiên.
- **Thi thử Bấm giờ:** Đề tiêu chuẩn **40 câu / 45 phút** (cân đối 3 chương), đề nước rút **20 câu / 20 phút**, đề tổng lực **60 câu / 60 phút**, chấm điểm thang **10.0** kèm xếp loại đại học và phân tích theo từng chương.
- **Tra cứu nhanh & Sổ tay:** Tìm kiếm tức thì có dấu/không dấu theo câu hỏi, đáp án hoặc số trang giáo trình; tự động lưu **Câu hay sai** và **Câu gắn sao** trên trình duyệt (`localStorage`).
- **Giao diện Sáng / Tối:** Chế độ Giấy Học Thuật (Light) và Tempest Night `#14123a` (Dark) tối ưu cho cả desktop lẫn điện thoại.

## Chạy & Build dự án

```bash
npm install
npm run dev          # Tự động parse 3 file .md -> JSON và khởi chạy dev server
npm run build        # Kiểm tra TypeScript + build bản production vào dist/
npm run generate:pdf # Gộp 3 file .md thành 1 file PDF A4 sạch đẹp kèm mã QR xin vote
```

## Danh mục chương

- [Chương 1: Khái luận về Triết học Mác-Lênin](./chuong-1-khai-luan-ve-triet-hoc-mac-lenin.md) — 50 câu (Câu 1 – Câu 50)
- [Chương 2: Phép biện chứng duy vật](./chuong-2-phep-bien-chung-duy-vat.md) — 160 câu (Câu 1 – Câu 160)
- [Chương 3: Chủ nghĩa duy vật lịch sử](./chuong-3-chu-nghia-duy-vat-lich-su.md) — 160 câu (Câu 1 – Câu 160)

## Ghi chú bản gốc

- Các dấu khoanh bút chì và chữ viết tay trên bản in đã được lược bỏ; toàn bộ đáp án được xác minh độc lập từ *Giáo trình Triết học Mác - Lênin (2021)* kèm số trang PDF tham chiếu.
- Hai câu hỏi trong bản in gốc có 2 phương án đều đánh nhãn `d.` được giữ nguyên theo bản gốc: **Chương 2 – Câu 68** (cả hai phương án `d.` đều trái với quan điểm phát triển, chọn phương án `d.` đầu tiên) và **Chương 3 – Câu 23** (đáp án đúng là `b.`).
- **Chương 1 – Câu 37** có hai phương án nhiễu `b.` và `d.` in trùng nhau (đáp án đúng là `c.`).
