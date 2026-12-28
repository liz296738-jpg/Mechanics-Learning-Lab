// 讲义第 67 页训练索引。题页、解析页与教材印刷页分列。
const drills: [number[], string, string, number, number][] = [
  [[8, 12, 13], "半拱受力与内铰力", "第 45 页 · 习题 2.16", 68, 76],
  [[18, 19, 63, 65], "两杆托架的节点位移", "第 61 页 · 例题 3.5", 69, 77],
  [[18, 19, 63], "改变杆件布置后的位移", "第 69 页 · 思考题 3.7", 70, 78],
  [[19, 63], "对称双杆的位移投影", "第 71 页 · 习题 3.12", 71, 79],
  [[24, 25, 27, 62], "扭矩图与跨段相对转角", "第 115 页 · 习题 5.3", 72, 80],
  [[30, 31, 35, 64], "移动载荷的最不利位置", "第 171 页 · 习题 7.7", 73, 81],
  [[35, 36, 58, 66], "槽形梁的拉压强度", "第 171 页 · 习题 7.8", 74, 82],
  [[49, 50, 64, 66], "钻床立柱的受力与直径设计", "第 248 页 · 习题 10.12", 75, 83],
];

export function Workbook({ page }: { page: number }) {
  const entries = drills.filter(([pages]) => pages.includes(page));
  if (!entries.length) return null;
  return (
    <details className="mt-5 text-sm">
      <summary className="accent font-semibold">讲义重点大题 · {entries.length} 道</summary>
      {entries.map(([, name, book, start, solution]) => (
        <div key={start} className="mt-3">
          <b>{name}</b>
          <p>
            讲义第 {start} 页做题 · 第 {solution} 页看解析
          </p>
          <p className="muted">教材{book}</p>
        </div>
      ))}
    </details>
  );
}
