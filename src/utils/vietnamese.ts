export function normalizeVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getAcademicGrade(score10: number): {
  letter: string;
  label: string;
  tone: 'emerald' | 'amber' | 'rose';
} {
  if (score10 >= 9.0) return { letter: 'A+', label: 'Xuất sắc · Chắc suất qua môn', tone: 'emerald' };
  if (score10 >= 8.5) return { letter: 'A', label: 'Giỏi · Vững kiến thức', tone: 'emerald' };
  if (score10 >= 8.0) return { letter: 'B+', label: 'Khá giỏi · Sắp chạm A', tone: 'emerald' };
  if (score10 >= 7.0) return { letter: 'B', label: 'Khá · An toàn qua môn', tone: 'amber' };
  if (score10 >= 5.5) return { letter: 'C', label: 'Trung bình khá · Cần ôn thêm', tone: 'amber' };
  if (score10 >= 4.0) return { letter: 'D', label: 'Đạt tối thiểu · Nên cày lại câu sai', tone: 'rose' };
  return { letter: 'F', label: 'Chưa đạt · Ôn kỹ lại theo chương', tone: 'rose' };
}
