import type { Figure as FigureKind } from "@/modules/content";

const ink = "#214654";
const mint = "#d8f2ec";
const teal = "#087f73";
const orange = "#df7c39";

const descriptions: Record<FigureKind, string> = {
  forces: "水平光滑面上的物块，重力 G 向下，支持力 N 向上，二力共线",
  beam: "跨长 L 的水平简支梁，左端 A 为固定铰支座，右端 B 为滚动铰支座，跨中集中力 F 向下",
  axial: "长 L、截面积 A 的等截面直杆，两端受等大反向的轴向拉力 F",
  bending: "截取梁的左段，A 点反力向上，距 A 为 x 的切口上有向下的剪力 V 和逆时针弯矩 M",
};

// 箭头局部坐标沿正 y 轴，尖端终止在力的标注位置。无需共享 marker ID。
function Arrow({
  x,
  y,
  length,
  angle = 0,
  color = teal,
  small = false,
}: {
  x: number;
  y: number;
  length: number;
  angle?: number;
  color?: string;
  small?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke={color}>
      <path d={`M0 0V${length - (small ? 6 : 12)}`} strokeWidth={small ? 3 : 4} />
      <path
        transform={`translate(0 ${length})`}
        fill={color}
        stroke="none"
        d={small ? "M0 0L-5 -10H5Z" : "M0 0L-7 -19L0 -16L7 -19Z"}
      />
    </g>
  );
}

function Dimension({
  left,
  right,
  start,
  y,
  label,
}: {
  left: number;
  right: number;
  start: number;
  y: number;
  label: string;
}) {
  const center = (left + right) / 2;
  const end = y + (y > start ? 8 : -8);
  return (
    <g strokeWidth="1.4">
      <path
        d={`M${left} ${start}V${end}M${right} ${start}V${end}
      M${left} ${y}H${center - 19}M${right} ${y}H${center + 19}`}
      />
      <path d={`M${left} ${y}l13 -3v6ZM${right} ${y}l-13 -3v6Z`} fill={ink} stroke="none" />
      <text x={center} y={y + 8} textAnchor="middle" fill={ink} stroke="none">
        {label}
      </text>
    </g>
  );
}

function Surface({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: Math.floor(width / 10) }, (_, i) => (
        <path key={i} d={`M${i * 10 + 9} 0l-8 8`} strokeWidth="1.35" opacity=".66" />
      ))}
      <path d={`M0 0H${width}`} />
    </g>
  );
}

function Forces() {
  return (
    <>
      <Surface x={88} y={145} width={304} />
      <rect x="165" y="63" width="150" height="82" fill={mint} />
      <path d="M167 137H313V143H167Z" fill={teal} opacity=".13" stroke="none" />
      <path d="M171 36H211L231 48M249 162L270 174H309" strokeWidth="1.4" />
      <Arrow x={240} y={104} length={86} angle={180} />
      <Arrow x={240} y={104} length={86} color={orange} />
      <circle cx="240" cy="104" r="5" fill={ink} stroke="none" />
      <g stroke="none">
        <text x="141" y="45" fill={teal}>
          N
        </text>
        <text x="316" y="183" fill={orange}>
          G
        </text>
      </g>
    </>
  );
}

function Beam() {
  return (
    <>
      <rect x="65" y="80" width="350" height="16" fill={mint} />
      <path d="M85 96L65 128H105ZM395 96L380 116H410Z" fill={mint} />
      <circle cx="85" cy="96" r="5" fill="white" />
      <circle cx="395" cy="96" r="5" fill="white" />
      <circle cx="387" cy="122" r="5.5" fill="white" />
      <circle cx="403" cy="122" r="5.5" fill="white" />
      <Surface x={55} y={128} width={60} />
      <Surface x={365} y={128} width={60} />
      <Arrow x={240} y={14} length={65} color={orange} />
      <g fill={ink} stroke="none">
        <text x="74" y="68">
          A
        </text>
        <text x="385" y="68">
          B
        </text>
        <text x="254" y="41" fill={orange}>
          F
        </text>
      </g>
      <Dimension left={85} right={395} start={145} y={177} label="L" />
    </>
  );
}

function Axial() {
  return (
    <>
      <path d="M130 59H350V125H130C112 125 112 59 130 59Z" fill={mint} />
      <path d="M119 106H350V123H130Q122 123 119 106Z" stroke="none" fill={teal} opacity=".13" />
      <path d="M130 59C148 59 148 125 130 125" strokeDasharray="4 5" strokeWidth="1.4" />
      <ellipse cx="350" cy="92" rx="13" ry="33" fill="#abe0d5" />
      <path d="M130 92H350" strokeDasharray="21 5 3 5" strokeWidth="1.5" />
      <Arrow x={130} y={92} length={100} angle={90} color={orange} />
      <Arrow x={350} y={92} length={100} angle={-90} color={orange} />
      <path d="M350 78L315 31H288" strokeWidth="1.4" />
      <g fill={orange} stroke="none">
        <text x="52" y="75">
          F
        </text>
        <text x="408" y="75">
          F
        </text>
        <text x="259" y="39" fill={ink}>
          A
        </text>
      </g>
      <Dimension left={130} right={350} start={135} y={173} label="L" />
    </>
  );
}

// 主图和缩略图共用切口中心，弯矩箭尖落在圆弧终点。
function SectionMoment({ x, y, mini = false }: { x: number; y: number; mini?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(20) scale(${mini ? 0.44 : 1})`} stroke={teal}>
      <path
        d="M33.941 33.941A48 48 0 0 0 0 -48"
        strokeWidth={mini ? 6 : 4}
        pathLength="100"
        strokeDasharray="92 10"
        strokeLinecap="butt"
      />
      <path transform="translate(0 -48)" d="M21 4Q10 4 0 0Q10 -4 15 -11Z" fill={teal} stroke="none" />
    </g>
  );
}

function Bending() {
  return (
    <>
      <Dimension left={85} right={326} start={75} y={38} label="x" />
      <rect x="85" y="87" width="241" height="24" fill={mint} />
      <path d="M326 70V125" strokeWidth="3" strokeDasharray="6 5" />
      <Arrow x={85} y={183} length={70} angle={180} />
      <Arrow x={326} y={99} length={84} color={orange} />
      <SectionMoment x={326} y={99} />
      <g stroke="none" fill={teal}>
        <text x="52" y="107" fill={ink}>
          A
        </text>
        <text x="100" y="169">
          R
          <tspan dy="7" fontSize="18">
            A
          </tspan>
        </text>
        <text x="290" y="167" fill={orange}>
          V
        </text>
        <text x="390" y="107">
          M
        </text>
      </g>
    </>
  );
}

function Thumbnail({ kind }: { kind: FigureKind }) {
  switch (kind) {
    case "forces":
      return (
        <>
          <Surface x={11} y={54} width={100} />
          <rect x="32" y="21" width="56" height="33" fill={mint} />
          <Arrow small x={60} y={37} angle={180} length={34} />
          <Arrow small x={60} y={37} length={35} color={orange} />
          <circle cx="60" cy="37" r="2" fill={ink} />
        </>
      );
    case "beam":
      return (
        <>
          <rect x="10" y="34" width="100" height="7" fill={mint} />
          <path d="M22 41L12 57H32ZM98 41L90 51H106Z" fill={mint} />
          <circle cx="94" cy="54" r="3" />
          <circle cx="102" cy="54" r="3" />
          <path d="M7 57H37M83 57H113" />
          <Arrow small x={60} y={4} length={29} color={orange} />
        </>
      );
    case "axial":
      return (
        <>
          <path d="M35 25H85V51H35C27 51 27 25 35 25Z" fill={mint} />
          <ellipse cx="85" cy="38" rx="5" ry="13" fill="#abe0d5" />
          <path d="M36 38H83" strokeWidth="1.5" strokeDasharray="6 4" />
          <Arrow small x={35} y={38} length={32} angle={90} color={orange} />
          <Arrow small x={85} y={38} length={32} angle={-90} color={orange} />
        </>
      );
    case "bending":
      return (
        <>
          <rect x="17" y="22" width="61" height="11" fill={mint} />
          <Arrow small x={17} y={64} length={30} angle={180} />
          <Arrow small x={78} y={27.5} length={36} color={orange} />
          <SectionMoment x={78} y={27.5} mini />
        </>
      );
  }
}

const figures = { forces: Forces, beam: Beam, axial: Axial, bending: Bending };

export function Figure({ kind, mini = false }: { kind: FigureKind; mini?: boolean }) {
  const Drawing = figures[kind];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="mechanic-figure"
      role="img"
      aria-label={descriptions[kind]}
      viewBox={mini ? "0 0 120 76" : "0 0 480 210"}
      fill="none"
      stroke={ink}
      strokeWidth={mini ? 2.8 : 2.5}
      strokeLinejoin="round"
      strokeLinecap="round"
      fontFamily="Georgia, 'Times New Roman', serif"
      fontStyle="italic"
      fontSize="28"
    >
      {mini ? <Thumbnail kind={kind} /> : <Drawing />}
    </svg>
  );
}
