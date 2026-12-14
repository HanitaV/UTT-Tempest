import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const VOTE_URL = 'https://award.utt.edu.vn/ung-vien/doi-utt-tempest-uv21';
const VOTE_DEADLINE = '00:00 ngày 16/12/2026';
const OG_IMAGE_URL = 'https://award.utt.edu.vn/media/nominees/UV21/og-8bbe7aed.jpg';
const OUTPUT_PDF = path.join(rootDir, 'UTT-Tempest-370-Cau-Triet-Hoc-Mac-Lenin.pdf');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function findBrowser() {
  const candidates = [
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Không tìm thấy Google Chrome hoặc Microsoft Edge để xuất PDF.');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function fetchImageBase64(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

function buildHtml(dataset, qrSvg, ogDataUri) {
  const ogVisual = ogDataUri
    ? `<img src="${ogDataUri}" alt="Đội UTT.Tempest - UV21" class="nominee-photo" />`
    : `<div class="nominee-fallback">
        <div class="fallback-shield">UV21</div>
        <div class="fallback-sub">UTT.TEMPEST</div>
      </div>`;

  const chapterSections = dataset.chapters
    .map((ch) => {
      const qs = dataset.questions.filter((q) => q.chapterId === ch.id);
      const qCards = qs
        .map((q) => {
          const allShort =
            q.options.length === 4 && q.options.every((o) => o.text.length <= 42);
          const optsHtml = q.options
            .map((opt) => {
              const isCorrect = opt.id === q.correctOptionId;
              return `<div class="opt ${isCorrect ? 'opt-correct' : ''}">
                <span class="opt-label">${escapeHtml(opt.label)}</span>
                <span class="opt-text">${escapeHtml(opt.text)}</span>
                ${isCorrect ? '<span class="opt-check">✓</span>' : ''}
              </div>`;
            })
            .join('');

          return `<article class="q-card">
            <div class="q-head">
              <span class="q-num">Câu ${q.number}</span>
              <div class="q-text">${escapeHtml(q.question)}</div>
            </div>
            <div class="opts ${allShort ? 'opts-2col' : 'opts-1col'}">
              ${optsHtml}
            </div>
            <div class="q-cite">
              <span class="cite-ans">Đáp án đúng: <strong>${escapeHtml(q.answerLetter)}</strong></span>
              <span class="cite-sep">•</span>
              <span class="cite-ref">${escapeHtml(q.citation)}</span>
            </div>
          </article>`;
        })
        .join('');

      const checkpointBanner =
        ch.id === 1
          ? `<div class="vote-checkpoint">
              <div class="vc-body">
                <div class="vc-tag">CHECKPOINT · HOÀN THÀNH CHƯƠNG 1 (50/370 CÂU)</div>
                <div class="vc-title">Chúc mừng bạn đã đi hết Chương 1! Tặng Đội UTT.Tempest (UV21) 1 vote lấy vía qua môn nhé</div>
                <div class="vc-text">
                  Chỉ mất 5 giây để bình chọn cho <strong>Đội UTT.Tempest (UV21 · Khoa CNTT)</strong> tại UTT Award 2026 trước hạn <strong>${VOTE_DEADLINE}</strong>:
                  <a href="${VOTE_URL}" class="vc-link">${VOTE_URL}</a>
                </div>
              </div>
              <div class="vc-qr">${qrSvg}</div>
            </div>`
          : ch.id === 2
            ? `<div class="vote-checkpoint">
                <div class="vc-body">
                  <div class="vc-tag">CHECKPOINT · VƯỢT QUÁ NỬA CHẶNG ĐƯỜNG (210/370 CÂU)</div>
                  <div class="vc-title">Chỉ còn Chương 3 nữa là về đích A+ Triết học!</div>
                  <div class="vc-text">
                    Nếu bộ tài liệu 370 câu này hữu ích, đừng quên quét mã QR hoặc bấm link bình chọn ủng hộ
                    <strong>Đội UTT.Tempest (UV21)</strong> trước hạn <strong>${VOTE_DEADLINE}</strong>:
                    <a href="${VOTE_URL}" class="vc-link">${VOTE_URL}</a>
                  </div>
                </div>
                <div class="vc-qr">${qrSvg}</div>
              </div>`
            : '';

      return `<section class="chapter-section">
        <div class="chapter-banner">
          <div class="cb-meta">
            <span class="cb-pill">${escapeHtml(ch.shortTitle.toUpperCase())}</span>
            <span class="cb-count">${ch.count} CÂU HỎI TRẮC NGHIỆM</span>
          </div>
          <h2 class="cb-title">${escapeHtml(ch.title)}</h2>
          <p class="cb-desc">${escapeHtml(ch.description)}</p>
        </div>
        <div class="questions-list">${qCards}</div>
        ${checkpointBanner}
      </section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>UTT Tempest — Ngân hàng 370 Câu Trắc nghiệm Triết học Mác-Lênin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,600;0,6..72,700;1,6..72,500&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4;
      margin: 16mm 14mm 17mm 14mm;
    }
    @page :first {
      margin: 13mm 14mm 14mm 14mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: "Be Vietnam Pro", "Segoe UI", Arial, sans-serif;
      color: #151426;
      background: #ffffff;
      font-size: 9.5pt;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Cover Page */
    .cover-page {
      break-after: page;
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 264mm;
    }
    .cover-top {
      border-top: 4px solid #14123a;
      padding-top: 14px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }
    .brand-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 11pt;
      color: #14123a;
      letter-spacing: -0.01em;
    }
    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border-radius: 7px;
      background: #14123a;
      color: #fbbf24;
      font-family: "JetBrains Mono", monospace;
      font-size: 9.5pt;
      font-weight: 700;
    }
    .edition-pill {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      color: #56536e;
      background: #f3efe6;
      border: 1px solid #e4ddd0;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .cover-title {
      font-family: "Newsreader", Georgia, serif;
      font-size: 27pt;
      font-weight: 700;
      line-height: 1.16;
      color: #14123a;
      margin: 0 0 10px 0;
    }
    .cover-title em {
      color: #d97706;
      font-style: italic;
    }
    .cover-subtitle {
      font-size: 10.5pt;
      color: #4b4865;
      margin: 0 0 18px 0;
      line-height: 1.55;
    }

    /* TOC Box */
    .toc-box {
      background: #faf8f4;
      border: 1px solid #e4ddd0;
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 14px;
    }
    .toc-heading {
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #7f7b96;
      margin: 0 0 10px 0;
    }
    .toc-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }
    .toc-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #ffffff;
      border: 1px solid #eae4d8;
      border-radius: 8px;
      padding: 8px 12px;
    }
    .toc-left {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }
    .toc-ch {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.5pt;
      font-weight: 700;
      color: #14123a;
      background: #f3efe6;
      padding: 2px 7px;
      border-radius: 5px;
      white-space: nowrap;
    }
    .toc-name {
      font-weight: 700;
      font-size: 9.5pt;
      color: #151426;
    }
    .toc-count {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.5pt;
      font-weight: 700;
      color: #059669;
      white-space: nowrap;
    }

    .notes-box {
      font-size: 8.5pt;
      color: #56536e;
      background: #ffffff;
      border-left: 3px solid #d97706;
      padding: 8px 12px;
      margin-bottom: 16px;
      line-height: 1.5;
    }
    .notes-box strong { color: #151426; }

    /* Hero Vote Spotlight on Cover */
    .vote-hero {
      background: #14123a;
      color: #f4f3fa;
      border-radius: 14px;
      padding: 18px 20px;
      border: 1.5px solid #f59e0b;
      display: flex;
      gap: 16px;
      align-items: center;
      justify-content: space-between;
    }
    .vh-content { flex: 1; min-width: 0; }
    .vh-badge {
      display: inline-block;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      font-weight: 700;
      color: #14123a;
      background: #fbbf24;
      padding: 3px 8px;
      border-radius: 999px;
      margin-bottom: 8px;
      letter-spacing: 0.03em;
    }
    .vh-title {
      font-size: 13.5pt;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 5px 0;
      line-height: 1.25;
    }
    .vh-sub {
      font-size: 8.8pt;
      color: #c7d2fe;
      margin: 0 0 9px 0;
    }
    .vh-pitch {
      font-size: 8.8pt;
      color: #f4f3fa;
      line-height: 1.48;
      margin: 0 0 12px 0;
    }
    .vh-pitch strong { color: #fde68a; }
    .vh-btn {
      display: inline-block;
      background: #fbbf24;
      color: #14123a !important;
      text-decoration: none;
      font-weight: 800;
      font-size: 9.2pt;
      padding: 8px 14px;
      border-radius: 8px;
    }
    .vh-url {
      display: block;
      margin-top: 6px;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      color: #93c5fd;
      text-decoration: none;
      word-break: break-all;
    }
    .vh-side {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .nominee-photo {
      width: 108px;
      height: 58px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.22);
    }
    .nominee-fallback {
      width: 108px;
      height: 58px;
      border-radius: 8px;
      background: rgba(251,191,36,0.14);
      border: 1px solid rgba(251,191,36,0.45);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .fallback-shield {
      font-family: "JetBrains Mono", monospace;
      font-weight: 800;
      font-size: 13pt;
      color: #fbbf24;
    }
    .fallback-sub {
      font-size: 6.5pt;
      letter-spacing: 0.08em;
      color: #e0e7ff;
    }
    .qr-frame {
      background: #ffffff;
      padding: 6px;
      border-radius: 10px;
      width: 108px;
      height: 108px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qr-frame svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .qr-caption {
      font-family: "JetBrains Mono", monospace;
      font-size: 7pt;
      font-weight: 700;
      color: #fde68a;
      text-align: center;
    }

    /* Chapter Banner */
    .chapter-section {
      margin-bottom: 14px;
    }
    .chapter-section + .chapter-section {
      break-before: page;
      page-break-before: always;
    }
    .chapter-banner {
      break-inside: avoid;
      page-break-inside: avoid;
      background: #14123a;
      color: #ffffff;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 12px;
      border-left: 5px solid #fbbf24;
    }
    .cb-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;
    }
    .cb-pill {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 700;
      color: #fbbf24;
      letter-spacing: 0.06em;
    }
    .cb-count {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      color: #c7d2fe;
    }
    .cb-title {
      font-family: "Newsreader", Georgia, serif;
      font-size: 15.5pt;
      font-weight: 700;
      margin: 0 0 3px 0;
      color: #ffffff;
    }
    .cb-desc {
      font-size: 8.4pt;
      color: #d6d3f0;
      margin: 0;
    }

    /* Question Card */
    .questions-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .q-card {
      break-inside: avoid;
      page-break-inside: avoid;
      border: 1px solid #e5e0d5;
      border-radius: 9px;
      padding: 9px 11px;
      background: #ffffff;
    }
    .q-head {
      display: flex;
      align-items: baseline;
      gap: 7px;
      margin-bottom: 6px;
    }
    .q-num {
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 700;
      color: #14123a;
      background: #f3efe6;
      border: 1px solid #e4ddd0;
      padding: 1.5px 6px;
      border-radius: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .q-text {
      font-weight: 700;
      font-size: 9.3pt;
      color: #151426;
      line-height: 1.4;
    }
    .opts {
      display: grid;
      gap: 4px;
      margin-bottom: 6px;
    }
    .opts-1col { grid-template-columns: 1fr; }
    .opts-2col { grid-template-columns: 1fr 1fr; }
    .opt {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 3.5px 7px;
      border-radius: 6px;
      border: 1px solid #f0ece4;
      background: #fcfbf9;
      font-size: 8.7pt;
      line-height: 1.38;
    }
    .opt-correct {
      background: #ecfdf5;
      border-color: #6ee7b7;
      color: #064e3b;
      font-weight: 600;
    }
    .opt-label {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.8pt;
      font-weight: 700;
      color: #56536e;
      min-width: 16px;
      flex-shrink: 0;
    }
    .opt-correct .opt-label {
      color: #059669;
    }
    .opt-text { flex: 1; }
    .opt-check {
      color: #059669;
      font-weight: 800;
      font-size: 9pt;
      flex-shrink: 0;
    }
    .q-cite {
      font-size: 8pt;
      color: #56536e;
      padding-top: 4px;
      border-top: 1px dashed #ece7dc;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
    }
    .cite-ans { color: #059669; }
    .cite-sep { color: #c4bdb0; }
    .cite-ref { font-style: italic; color: #6b6782; }

    /* Mid-doc Checkpoint Vote Card */
    .vote-checkpoint {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-top: 12px;
      background: #faf8f4;
      border: 1.5px solid #f59e0b;
      border-radius: 10px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .vc-body { flex: 1; }
    .vc-tag {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.2pt;
      font-weight: 700;
      color: #b45309;
      margin-bottom: 3px;
    }
    .vc-title {
      font-weight: 800;
      font-size: 9.8pt;
      color: #14123a;
      margin-bottom: 3px;
    }
    .vc-text {
      font-size: 8.3pt;
      color: #4b4865;
      line-height: 1.45;
    }
    .vc-link {
      color: #1d4ed8;
      font-weight: 700;
      text-decoration: underline;
    }
    .vc-qr {
      width: 66px;
      height: 66px;
      background: #ffffff;
      border: 1px solid #e4ddd0;
      border-radius: 7px;
      padding: 4px;
      flex-shrink: 0;
    }
    .vc-qr svg { width: 100%; height: 100%; display: block; }

    /* Closing Back Card */
    .closing-card {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-top: 16px;
      background: #14123a;
      color: #f4f3fa;
      border-radius: 14px;
      padding: 18px 20px;
      border: 2px solid #fbbf24;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .closing-card h3 {
      font-family: "Newsreader", Georgia, serif;
      font-size: 16pt;
      margin: 0 0 6px 0;
      color: #fbbf24;
    }
    .closing-card p {
      font-size: 8.8pt;
      margin: 0 0 10px 0;
      color: #e0e7ff;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <!-- COVER PAGE -->
  <section class="cover-page">
    <div class="cover-top">
      <div class="brand-row">
        <div class="brand-badge">
          <span class="brand-mark">UT</span>
          <span>UTT TEMPEST</span>
        </div>
        <span class="edition-pill">PHIÊN BẢN ÔN THI 2026 · 370 CÂU CÓ ĐÁP ÁN</span>
      </div>

      <h1 class="cover-title">
        Ngân hàng 370 Câu Trắc nghiệm<br />
        <em>Triết học Mác - Lênin</em>
      </h1>
      <p class="cover-subtitle">
        Tổng hợp đầy đủ 3 chương từ bộ đề gốc (81 trang), đã làm sạch hoàn toàn vết khoanh tay và đối chiếu đáp án độc lập kèm số trang trích dẫn từ <strong>Giáo trình Triết học Mác - Lênin (2021)</strong> dành cho sinh viên Đại học.
      </p>

      <div class="toc-box">
        <div class="toc-heading">Mục lục tài liệu</div>
        <div class="toc-grid">
          ${dataset.chapters
            .map(
              (c) => `<div class="toc-item">
                <div class="toc-left">
                  <span class="toc-ch">${escapeHtml(c.shortTitle)}</span>
                  <span class="toc-name">${escapeHtml(c.title)}</span>
                </div>
                <span class="toc-count">${c.count} câu</span>
              </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="notes-box">
        <strong>Lưu ý bản gốc:</strong> Hai câu trong bản in gốc có 2 phương án đều đánh nhãn <code>d.</code> được giữ nguyên trung thực: <strong>Chương 2 – Câu 68</strong> (chọn phương án <code>d.</code> đầu tiên) và <strong>Chương 3 – Câu 23</strong> (đáp án đúng là <code>b.</code>). <strong>Chương 1 – Câu 37</strong> có hai phương án nhiễu <code>b.</code> và <code>d.</code> in trùng nhau (đáp án đúng là <code>c.</code>).
      </div>
    </div>

    <!-- HERO VOTE SPOTLIGHT -->
    <div class="vote-hero">
      <div class="vh-content">
        <span class="vh-badge">🏆 UTT AWARD 2026 · UV21 · ⏰ HẠN CHÓT ${VOTE_DEADLINE.toUpperCase()}</span>
        <h2 class="vh-title">Xin 1 lượt bình chọn cho Đội UTT.Tempest</h2>
        <p class="vh-sub">
          Khoa Công nghệ thông tin · Giải Khuyến khích Sinh viên An ninh mạng 2026 (Cybersecurity Student Contest)
        </p>
        <p class="vh-pitch">
          Bộ tài liệu 370 câu sạch đẹp này được biên tập miễn phí để các bạn sinh viên UTT ôn thi thật nhàn. Cổng bình chọn sẽ đóng lúc <strong>${VOTE_DEADLINE}</strong> — hãy dành <strong>5 giây</strong> quét mã QR hoặc bấm nút bên dưới để tiếp lửa nước rút cho <strong>Đội UTT.Tempest (UV21)</strong> và nhận trọn <strong>Vía A+ Triết học</strong> nhé!
        </p>
        <a href="${VOTE_URL}" class="vh-btn">Bình chọn ngay cho Đội UTT.Tempest (UV21) ↗</a>
        <a href="${VOTE_URL}" class="vh-url">${VOTE_URL}</a>
      </div>
      <div class="vh-side">
        ${ogVisual}
        <div class="qr-frame">${qrSvg}</div>
        <div class="qr-caption">QUÉT QR · VOTE UV21</div>
      </div>
    </div>
  </section>

  <!-- 3 CHAPTERS -->
  ${chapterSections}

  <!-- CLOSING CARD -->
  <section class="closing-card">
    <div style="flex:1">
      <h3>Chúc bạn đạt điểm A+ Triết học Mác - Lênin!</h3>
      <p>
        Bạn vừa hoàn thành toàn bộ <strong>370 câu hỏi trắc nghiệm</strong> của học phần. Đừng quên chia sẻ file PDF này cho bạn bè trong nhóm lớp cùng ôn thi, và dành 5 giây bình chọn tiếp lửa cho <strong>Đội UTT.Tempest (UV21 · Khoa CNTT)</strong> tại UTT Award 2026 trước hạn <strong>${VOTE_DEADLINE}</strong> nhé!
      </p>
      <a href="${VOTE_URL}" class="vh-btn">Mở trang bình chọn Đội UTT.Tempest (UV21) ↗</a>
      <a href="${VOTE_URL}" class="vh-url">${VOTE_URL}</a>
    </div>
    <div class="vh-side">
      <div class="qr-frame">${qrSvg}</div>
      <div class="qr-caption">QUÉT QR · VOTE UV21</div>
    </div>
  </section>
</body>
</html>`;
}

async function waitForCdpTarget(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Hết thời gian chờ Chrome DevTools Protocol.');
}

async function renderPdfViaCdp(html, outputPdfPath, previewPngPath = null) {
  const browserPath = findBrowser();
  const cdpPort = await getFreePort();
  const httpPort = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'utt-pdf-chrome-'));

  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });

  await new Promise((resolve) => server.listen(httpPort, '127.0.0.1', resolve));

  const chrome = spawn(
    browserPath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws;
  try {
    const wsUrl = await waitForCdpTarget(cdpPort);
    ws = new WebSocket(wsUrl);

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let msgId = 0;
    const pending = new Map();
    const listeners = new Map();

    ws.addEventListener('message', (event) => {
      const data = JSON.parse(String(event.data));
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      } else if (data.method && listeners.has(data.method)) {
        for (const fn of listeners.get(data.method)) fn(data.params);
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    const waitForEvent = (method, timeoutMs = 15000) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), timeoutMs);
        const set = listeners.get(method) || new Set();
        const handler = (params) => {
          clearTimeout(timer);
          set.delete(handler);
          resolve(params);
        };
        set.add(handler);
        listeners.set(method, set);
      });

    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 794,
      height: 1123,
      deviceScaleFactor: 2,
      mobile: false,
    });

    const loaded = waitForEvent('Page.loadEventFired', 20000);
    await send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/` });
    await loaded;

    // Wait for web fonts with 5s fallback
    await send('Runtime.evaluate', {
      expression: `Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 5000))])`,
      awaitPromise: true,
    });
    await new Promise((r) => setTimeout(r, 300));

    if (previewPngPath) {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(previewPngPath, Buffer.from(shot.data, 'base64'));
    }

    const headerTemplate = `
      <div style="width:100%;font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#7f7b96;padding:0 14mm;display:flex;justify-content:space-between;align-items:center;">
        <span>UTT Tempest · Ngân hàng 370 Câu Trắc nghiệm Triết học Mác - Lênin</span>
        <span>Giáo trình 2021</span>
      </div>`;

    const footerTemplate = `
      <div style="width:100%;font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#56536e;padding:0 14mm;display:flex;justify-content:space-between;align-items:center;">
        <span>Ủng hộ Đội UTT.Tempest (UV21 · Hạn 00:00 16/12/2026): <strong style="color:#14123a;">award.utt.edu.vn/ung-vien/doi-utt-tempest-uv21</strong></span>
        <span>Trang <span class="pageNumber"></span> / <span class="totalPages"></span></span>
      </div>`;

    const pdfRes = await send('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate,
      footerTemplate,
      marginTop: 0.63,
      marginBottom: 0.67,
      marginLeft: 0.55,
      marginRight: 0.55,
    });

    const pdfBuf = Buffer.from(pdfRes.data, 'base64');
    fs.writeFileSync(outputPdfPath, pdfBuf);
    return pdfBuf;
  } finally {
    try {
      ws?.close();
    } catch {}
    try {
      chrome.kill('SIGKILL');
    } catch {}
    server.close();
    setTimeout(() => {
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
      } catch {}
    }, 300);
  }
}

async function main() {
  // Ensure JSON data is fresh from the 3 Markdown files
  execFileSync(process.execPath, [path.join(__dirname, 'generate-quiz-data.mjs')], {
    stdio: 'inherit',
  });

  const dataPath = path.join(rootDir, 'src', 'data', 'questions.generated.json');
  const dataset = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const qrSvg = await QRCode.toString(VOTE_URL, {
    type: 'svg',
    margin: 1,
    color: { dark: '#14123a', light: '#ffffff' },
  });

  const ogDataUri = await fetchImageBase64(OG_IMAGE_URL);
  const html = buildHtml(dataset, qrSvg, ogDataUri);

  const previewArg = process.argv.find((a) => a.startsWith('--preview='));
  const previewPath = previewArg ? previewArg.slice('--preview='.length) : null;

  const pdfBuf = await renderPdfViaCdp(html, OUTPUT_PDF, previewPath);

  const latin = pdfBuf.toString('latin1');
  const isPdf = latin.startsWith('%PDF-');
  const uriMatches = (latin.match(/award\.utt\.edu\.vn\/ung-vien\/doi-utt-tempest-uv21/g) || []).length;
  const pageMatches = (latin.match(/\/Type\s*\/Page\b/g) || []).length;
  const sizeKb = (pdfBuf.length / 1024).toFixed(1);

  if (!isPdf || uriMatches === 0 || pageMatches < 10) {
    throw new Error(
      `PDF validation failed: isPdf=${isPdf}, pages=${pageMatches}, uriLinks=${uriMatches}`
    );
  }

  console.log(
    `[UTT Tempest PDF] Generated ${path.basename(OUTPUT_PDF)} (${sizeKb} KB, ${pageMatches} pages, ${uriMatches} embedded vote links)`
  );
}

main().catch((err) => {
  console.error('[UTT Tempest PDF] ERROR:', err);
  process.exit(1);
});
