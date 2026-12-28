// 斜拉桥透视插图。两排拉索的锚点随桥面投影收敛，图像不作为题目受力模型。
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const road = (x: number) => 201 - x * 0.085;
const scale = (x: number) => (1040 - x) / 720;

function Pylon({ x, front }: { x: number; front: boolean }) {
  const k = scale(x);
  const y = road(x);
  const fill = front ? "#e2f5f0" : "#a9dbd4";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke="#277977" strokeWidth="1.3">
      <path d="M-5 -147H4L9 47H-10Z" fill={fill} />
      <path d="M4 -147L9 -145L15 46L9 47Z" fill="#58aaa6" />
      <path d="M-2 -141L-5 42M1 -140L4 43" stroke="#8fcac3" strokeWidth=".8" />
      <path d="M-10 41H10L16 45V54H-15V46Z" fill="#a5d9cd" />
      <path d="M-15 46H10V54M10 46L16 45" fill="none" />
    </g>
  );
}

function Stays({ x, left, right, front }: { x: number; left: number; right: number; front: boolean }) {
  const s = scale(x);
  return (
    <g fill="none" stroke={front ? "#368d89" : "#7abcb3"} strokeWidth={front ? 1.15 : 0.8}>
      {[left, right].map((span) =>
        range(12).map((i) => {
          const a = x + span * (1 - i * 0.072);
          const b = x + (span > 0 ? 4 : -4) * s;
          return <path key={a} d={`M${b} ${road(x) - (139 - 4 * i) * s}L${a} ${road(a) - 2 * s}`} />;
        }),
      )}
    </g>
  );
}

function Tower({ x, left, right, front }: { x: number; left: number; right: number; front: boolean }) {
  const u = scale(x);
  const offset = front ? 0 : -43 * u;
  return (
    <g transform={`translate(${offset} ${front ? 0 : -10 * u})`}>
      {!front && (
        <g transform={`translate(${x} ${road(x)}) scale(${u})`} stroke="#328982" strokeWidth="1.25">
          <path
            d="M0 -128L43 -121V-113L0 -120ZM0 -25L43 -18V-10L0 -17ZM0 34L43 41V49L0 42Z"
            fill="#77bdb5"
          />
          <path d="M0 -128L43 -121L47 -123L4 -130Z" fill="#dcf6ea" />
        </g>
      )}
      <Stays {...{ x, left, right, front }} />
      <Pylon x={x} front={front} />
    </g>
  );
}

function Landscape() {
  const hills = [
    [157, 123, 150, 175, 129, 126, 150, 145, 117, 72, 104, 121, 92, 112, 116],
    [153, 159, 174, 137, 163, 148, 163, 133, 144, 125, 150, 127, 99, 122, 76],
  ];
  return (
    <>
      {hills.map((line, j) => {
        const d = range(280)
          .map((i) => {
            const b = Math.floor(i / 20),
              t = (i % 20) / 20;
            const height =
              line[b] * (1 - t) +
              line[b + 1] * t +
              3 * Math.sin(i * 0.36) +
              1.6 * Math.cos(i * 1.73) +
              Math.sin(i * 2.66);
            return `${i ? "L" : "M"}${i * 2.6} ${height.toFixed(1)}`;
          })
          .join("");
        return (
          <path
            key={j}
            d={d + "V203H0Z"}
            fill={j ? "#c4e8de" : "#d7efe7"}
            stroke="#a3d5cd"
            strokeWidth=".85"
          />
        );
      })}
      <path d="M0 194L130 175L163 184L223 167L392 189L487 177L551 183L690 145V208H0Z" fill="#adddd3" />
      <path d="M0 203L680 184V280H0Z" fill="#d7f2ec" />
      <g stroke="#86c8be" fill="none" strokeWidth=".9">
        {range(105).map((i) => (
          <path key={i} d={`M${(i * 73) % 670} ${207 + ((i * 19) % 61)}h${6 + ((i * 37) % 60)}`} />
        ))}
      </g>
      <g fill="#66b1a6" opacity=".75">
        {range(100).map((i) => {
          const x = (i * 113) % 705;
          const y = x < 530 ? 200 - Math.cos(x * 0.04) * 5 : 192 - (x - 530) * 0.17;
          const h = (6 + (i % 10)) * 0.01 + (x > 570 ? 0.1 : 0);
          return (
            <path
              key={i}
              transform={`translate(${x} ${y}) scale(${h})`}
              d="M0 -100L-19 -53H-11L-26 -27H-17L-34 0H34L17 -27H26L11 -53H19Z"
            />
          );
        })}
      </g>
    </>
  );
}

export function Bridge() {
  const pylons = [
    { x: 331, left: -231, right: 142 },
    { x: 579, left: -99, right: 74 },
  ];
  return (
    <svg
      className="bridge"
      viewBox="0 0 670 270"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="#83bcb7" strokeWidth=".7" opacity=".52" />
        </pattern>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke="#317d7c" strokeWidth=".7" />
        </pattern>
      </defs>
      <path d="M0 0H670V270H0Z" fill="url(#grid)" />
      <Landscape />
      {[112, 205, 476, 652].map((x) => (
        <g key={x} transform={`translate(${x} ${road(x)}) scale(${scale(x)})`} stroke="#579e98">
          <path d="M-16 0L-9 46H3L7 0Z" fill="#ccebe2" />
          <path d="M1 0L-2 46H4L9 0Z" fill="#76b4aa" />
          <path d="M-18 46H9V51H-18Z" fill="#b3e4d8" />
        </g>
      ))}
      {pylons.map((p) => (
        <Tower key={p.x} {...p} front={false} />
      ))}
      <g stroke="#337e7c" strokeLinejoin="round">
        <path d="M-5 190L675 140V144L-5 202Z" fill="#e0f7f0" />
        <path d="M-5 201L675 144V149L-5 218Z" fill="#87c3b9" strokeWidth="1.5" />
        <path d="M-5 204L675 145V149L-5 215Z" fill="url(#hatch)" />
        <path d="M0 193L675 141M0 196L675 143" strokeDasharray="12 8" strokeWidth=".7" />
        <path d="M0 198L675 143M0 206L675 146" strokeWidth="1.2" />
        {range(95).map((i) => (
          <path key={i} d={`M${7.2 * i} ${road(i * 7.2)}v-4`} strokeWidth=".8" />
        ))}
      </g>
      {pylons.map((p) => (
        <Tower key={p.x} {...p} front />
      ))}
      <g stroke="#2b837f" opacity=".8">
        <path
          d="M331 10V254M579 35V254M125 34H403M498 67H652M76 121V246"
          strokeDasharray="5 5"
          strokeWidth=".8"
        />
        <path d="M314 239H596M326 245L336 233M574 245L584 233M76 239H303M71 245L81 233" />
        <path d="M331 239l10 -2v4ZM579 239l-10 -2v4Z" fill="#2b837f" />
        <path
          className="coordinate"
          d="M165 85h35l-6 -5m6 5l-6 5M165 85V55l-5 6m5 -6l5 6"
          strokeWidth="1.4"
        />
        <path d="M467 103v51" strokeWidth="2.2" />
        <path d="M463 146h8l-4 10Z" fill="#237871" />
      </g>
      <g fontFamily="Georgia, serif" fontStyle="italic" fontSize="17" fill="#256f6d">
        <g className="coordinate">
          <text x="205" y="89">
            x
          </text>
          <text x="150" y="52">
            y
          </text>
        </g>
        <text x="477" y="114">
          F
        </text>
        <text x="448" y="234">
          L
        </text>
      </g>
    </svg>
  );
}
