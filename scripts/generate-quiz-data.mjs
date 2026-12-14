import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const CHAPTERS = [
  {
    id: 1,
    slug: 'chuong-1',
    shortTitle: 'Chương 1',
    title: 'Khái luận về Triết học Mác-Lênin',
    description: 'Nguồn gốc, đối tượng, vấn đề cơ bản của triết học và sự ra đời của triết học Mác-Lênin.',
    file: 'chuong-1-khai-luan-ve-triet-hoc-mac-lenin.md',
    expectedCount: 50,
  },
  {
    id: 2,
    slug: 'chuong-2',
    shortTitle: 'Chương 2',
    title: 'Phép biện chứng duy vật',
    description: 'Vật chất và ý thức, hai nguyên lý, các cặp phạm trù, ba quy luật cơ bản và lý luận nhận thức.',
    file: 'chuong-2-phep-bien-chung-duy-vat.md',
    expectedCount: 160,
  },
  {
    id: 3,
    slug: 'chuong-3',
    shortTitle: 'Chương 3',
    title: 'Chủ nghĩa duy vật lịch sử',
    description: 'Hình thái kinh tế - xã hội, giai cấp, nhà nước, ý thức xã hội và triết học về con người.',
    file: 'chuong-3-chu-nghia-duy-vat-lich-su.md',
    expectedCount: 160,
  },
];

function normalizeText(str) {
  return str.replace(/\s+/g, ' ').trim();
}

function parseChapter(chapter) {
  const filePath = path.join(rootDir, chapter.file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Không tìm thấy file nguồn: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const blocks = raw
    .split(/\n(?=\*\*Câu\s+\d+\.\*\*)/)
    .filter((b) => b.trim().startsWith('**Câu'));

  if (blocks.length !== chapter.expectedCount) {
    throw new Error(
      `${chapter.file}: Kỳ vọng ${chapter.expectedCount} câu, nhưng parse được ${blocks.length} câu.`
    );
  }

  return blocks.map((block, index) => {
    const qMatch = block.match(/^\*\*Câu\s+(\d+)\.\*\*\s*([\s\S]*?)\n\n-\s+\*\*/);
    if (!qMatch) {
      throw new Error(`${chapter.file} (block ${index + 1}): Không parse được nội dung câu hỏi.`);
    }

    const number = Number(qMatch[1]);
    const question = normalizeText(qMatch[2]);

    const optMatches = [...block.matchAll(/^-\s+\*\*([a-d])\.\*\*\s*(.+)$/gm)];
    if (optMatches.length < 4) {
      throw new Error(`${chapter.file} Câu ${number}: Chỉ có ${optMatches.length} phương án.`);
    }

    const labelSeen = new Map();
    const options = optMatches.map((m, optIdx) => {
      const rawLabel = m[1].toLowerCase();
      const count = (labelSeen.get(rawLabel) ?? 0) + 1;
      labelSeen.set(rawLabel, count);

      return {
        id: `opt-${optIdx}`,
        rawLabel,
        label: count > 1 ? `${rawLabel.toUpperCase()} (${count})` : rawLabel.toUpperCase(),
        isDuplicateLabel: count > 1,
        text: normalizeText(m[2]),
      };
    });

    const ansMatch = block.match(
      /^>\s+\*\*Đáp án:\*\*\s+\*\*([a-d])\.\*\*\s*([\s\S]+?)(?:\s+\*\((.+)\)\*)?$/m
    );
    if (!ansMatch) {
      throw new Error(`${chapter.file} Câu ${number}: Không parse được dòng đáp án.`);
    }

    const answerLetter = ansMatch[1].toLowerCase();
    const answerText = normalizeText(ansMatch[2]);
    const citation = ansMatch[3] ? normalizeText(ansMatch[3]) : '';

    if (!citation) {
      throw new Error(`${chapter.file} Câu ${number}: Thiếu trích dẫn trang giáo trình.`);
    }

    const matchingByLetter = options.filter((opt) => opt.rawLabel === answerLetter);
    if (matchingByLetter.length === 0) {
      throw new Error(
        `${chapter.file} Câu ${number}: Không tìm thấy phương án khớp chữ cái đáp án "${answerLetter}".`
      );
    }

    let correctOption = matchingByLetter[0];
    if (matchingByLetter.length > 1) {
      const exact = matchingByLetter.find(
        (opt) => opt.text.toLowerCase() === answerText.toLowerCase()
      );
      if (exact) {
        correctOption = exact;
      }
    }

    return {
      id: `c${chapter.id}-q${number}`,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      number,
      question,
      options,
      correctOptionId: correctOption.id,
      answerLetter: answerLetter.toUpperCase(),
      answerText,
      citation,
    };
  });
}

function main() {
  const allQuestions = [];
  const chaptersSummary = [];

  for (const chapter of CHAPTERS) {
    const parsed = parseChapter(chapter);
    allQuestions.push(...parsed);
    chaptersSummary.push({
      id: chapter.id,
      slug: chapter.slug,
      shortTitle: chapter.shortTitle,
      title: chapter.title,
      description: chapter.description,
      count: parsed.length,
    });
  }

  if (allQuestions.length !== 370) {
    throw new Error(`Tổng số câu phải là 370, hiện tại là ${allQuestions.length}.`);
  }

  // Verify special edge cases explicitly
  const c2q68 = allQuestions.find((q) => q.id === 'c2-q68');
  const c3q23 = allQuestions.find((q) => q.id === 'c3-q23');
  if (!c2q68 || c2q68.options.length !== 5 || c2q68.correctOptionId !== 'opt-3') {
    throw new Error('Kiểm tra edge-case Chương 2 Câu 68 thất bại!');
  }
  if (!c3q23 || c3q23.options.length !== 5 || c3q23.correctOptionId !== 'opt-1') {
    throw new Error('Kiểm tra edge-case Chương 3 Câu 23 thất bại!');
  }

  const outDir = path.join(rootDir, 'src', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'questions.generated.json');

  const payload = {
    generatedAt: new Date().toISOString(),
    totalQuestions: allQuestions.length,
    chapters: chaptersSummary,
    questions: allQuestions,
  };

  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
  console.log(
    `[UTT Tempest] Parsed ${allQuestions.length} questions (${chaptersSummary
      .map((c) => c.count)
      .join(' + ')}), 370/370 valid single correct answer, 370/370 citations -> src/data/questions.generated.json`
  );
}

main();
