const ink = "#182F3B";
const teal = "#087E73";
const accent = "#BF5D1C";
const pale = "#D7EDE9";
const gray = "#657682";

function Weld() {
  return (
    <>
      <g stroke={ink} strokeWidth="2" strokeLinejoin="round" fill="#E2E9EC">
        <path d="M60 12H85V138H60ZM45 138H280V157H45Z" />
        <path d="M85 138V34L189 138Z" fill={pale} />
      </g>
      <g stroke={gray} strokeWidth="1.4" fill="none">
        <path d="M53 34H32M39 34V138M32 138H45M85 163V182M189 163V182M85 175H189" />
        <path d="M130 79l-7 7 7 7" />
      </g>
      <path d="M85 138L137 86" stroke={teal} strokeWidth="4" />
      <path d="M139 84L180 43H201" stroke={teal} strokeWidth="1.5" fill="none" />
      <circle cx="85" cy="138" r="4" fill={accent} />
      <path d="M85 138L143 116H202" stroke={accent} strokeWidth="1.5" fill="none" />
      <text x="19" y="92" fontStyle="italic">
        h
      </text>
      <text x="137" y="197" textAnchor="middle">
        焊脚 <tspan fontStyle="italic">h</tspan>
      </text>
      <text x="209" y="48" fill={teal}>
        焊喉 <tspan fontStyle="italic">a</tspan>
      </text>
      <text x="209" y="72" fill={teal} fontStyle="italic">
        a ≈ 0.7h
      </text>
      <text x="209" y="121" fill={accent}>
        焊根
      </text>
    </>
  );
}

function SteelSection() {
  return (
    <>
      <path
        d="M42 28H146V43H101V157H146V172H42V157H87V43H42Z"
        fill={pale}
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M94 9V181" stroke={gray} strokeWidth="1.6" strokeDasharray="10 4 2 4" />
      <path d="M12 100H189" stroke={teal} strokeWidth="2" strokeDasharray="10 4 2 4" />
      <circle cx="94" cy="100" r="3.5" fill={teal} />
      <path d="M151 28H180M172 28V100M165 100H180" stroke={accent} strokeWidth="1.5" fill="none" />
      <text x="187" y="68" fill={accent}>
        <tspan fontStyle="italic">c</tspan> = 90 mm
      </text>
      <text x="198" y="105" fill={teal}>
        水平强轴
      </text>
      <text x="94" y="200" textAnchor="middle" fill={gray}>
        竖直弱轴
      </text>
      <text x="179" y="148">
        强轴示意表值
      </text>
      <text x="179" y="173">
        <tspan fontStyle="italic">I</tspan> = 1800 cm⁴
      </text>
    </>
  );
}

function Joint() {
  // 例题位移放大至每毫米 300 个坐标单位。SVG 的纵轴向下。
  // 两个投影终点分别为 (192,157) 和 (211.2,51.4)，两条垂线交于 (192,37)。
  return (
    <>
      <g fill="none" strokeLinecap="round">
        <path d="M24 157H132L100.5 199" stroke={ink} strokeWidth="5" />
        <path d="M192 13V169M168 19L276 100" stroke={gray} strokeDasharray="5 4" strokeWidth="1.7" />
        <path d="M182 157V147H192M205.2 59.4l8 6 6-8" stroke={gray} strokeWidth="1.4" />
        <path d="M132 157H192M132 157L211.2 51.4" stroke={teal} strokeWidth="3" />
        <path d="M132 157L192 37" stroke={accent} strokeWidth="2.5" />
        <path d="M106 37H186M85 100H160.5" stroke={accent} strokeWidth="1.2" />
        <path d="M175.2 99.4L190 119H209" stroke={teal} strokeWidth="1.2" />
      </g>
      <path d="M192 37L181 48L191 53Z" fill={accent} />
      <circle cx="192" cy="37" r="4" fill={accent} />
      <circle cx="132" cy="157" r="5" />
      <circle cx="192" cy="157" r="4" fill={teal} />
      <circle cx="211.2" cy="51.4" r="4" fill={teal} />
      <text x="14" y="42" fill={accent}>
        垂线交点 B′
      </text>
      <text x="14" y="105" fill={accent}>
        节点位移
      </text>
      <text x="36" y="145">
        杆 1
      </text>
      <text x="54" y="193">
        杆 2
      </text>
      <text x="111" y="145" fontStyle="italic">
        B
      </text>
      <text x="133" y="188" fill={teal}>
        伸长 0.20 mm
      </text>
      <text x="214" y="125" fill={teal}>
        伸长 0.44 mm
      </text>
    </>
  );
}

export function ExtraDiagram({ page }: { page: number }) {
  const entry = [
    [23, Weld, "角焊缝截面。等焊脚为 h，焊根到斜边的垂距为焊喉厚度 a。"],
    [59, SteelSection, "工字钢示意。水平强轴到上缘的距离为 90 mm，强轴惯性矩示意值为 1800 cm⁴。"],
    [
      63,
      Joint,
      "两杆节点位移作图。由 B 沿两杆分别量取 0.20 mm 与 0.44 mm 的伸长，过终点作垂线交于 B′。",
    ],
  ] as const;
  const selected = entry.find(([number]) => page === number);
  if (!selected) return null;
  const [, Drawing, label] = selected;
  return (
    <svg viewBox="0 0 320 210" role="img" aria-label={label} fill={ink} fontSize="16">
      <title>{label}</title>
      <Drawing />
    </svg>
  );
}
