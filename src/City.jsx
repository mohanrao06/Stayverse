import React from "react";
const range = (n) => Array.from({ length: n }, (_, i) => i);
function Block({ x, y, w, color, side, rows, accent }) {
  return (
    <g transform={`translate(${x} ${y}) skewY(-6)`}>
      <path fill={side} d={`M${w} 0 l52 20 v400 h-52Z`} />
      <rect width={w} height="400" fill={color} />
      <path d={`M-5 0H${w + 5}v7H-5Z`} fill="white" />
      {range(rows).map((i) => (
        <g key={i} transform={`translate(0 ${17 + i * 48})`}>
          {range(3).map((j) => (
            <g key={j}>
              <rect
                x={10 + j * w * 0.31}
                width={w * 0.23}
                height="32"
                fill={i % 3 === j ? "#ffbf84" : "#5545a3"}
              />
              <path
                d={`M${12 + j * w * 0.31} 0h${w * 0.18}l-${w * 0.18} 23Z`}
                fill="#fff"
                opacity=".22"
              />
              <rect
                x={w + 7 + j * 15}
                y={4 + j * 6}
                width="8"
                height="26"
                fill="#48368c"
              />
            </g>
          ))}
          <rect
            x="3"
            y="18"
            width={w - 6}
            height="14"
            fill={accent}
            opacity=".82"
          />
          <path stroke="#493784" d={`M3 18H${w - 3}`} />
          <rect x="-4" y="31" width={w + 8} height="6" fill="white" />
          {[15, w - 26].map((k) => (
            <g key={k} transform={`translate(${k} 29)`}>
              <ellipse cy="-7" rx="5" ry="10" fill="#288886" />
              <circle cx="6" cy="-5" r="6" fill="#46b99e" />
              <path d="M-6 -5H12L10 2H-4Z" fill="#ff855e" />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}
export default function City() {
  return (
    <svg className="city" viewBox="0 0 680 360" aria-hidden="true">
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffad77" />
          <stop offset="1" stopColor="#ffe4af" />
        </linearGradient>
      </defs>
      <circle cx="427" cy="160" r="114" fill="url(#sun)" />
      {[
        [146, 124],
        [305, 71],
        [554, 105],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill="white"
          opacity=".8"
          d="M0 0Q4-13 23-12C31-42 70-35 72-14Q97-16 108 0Z"
        />
      ))}
      {range(25).map((i) => (
        <g
          key={i}
          transform={`translate(${i * 29} ${274 - ((i * 71) % 106) - i * 3})`}
          opacity=".45"
        >
          <rect width="39" height="230" fill="#afa0ed" />
          {range(6).map((j) => (
            <path
              key={j}
              d={`M5 ${10 + j * 15}h27`}
              stroke="white"
              strokeWidth="5"
              strokeDasharray="5 4"
            />
          ))}
        </g>
      ))}
      <path
        stroke="#554192"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        d="M216 74q10-2 14 7q3-10 13-12m8 25q7 0 10 5q2-7 9-8m129-47q7 0 10 5q2-7 9-8"
      />
      <Block
        x={515}
        y={64}
        w={115}
        rows={7}
        color="#a399ef"
        side="#6955bb"
        accent="#7963d4"
      />
      <Block
        x={336}
        y={163}
        w={100}
        rows={5}
        color="#e5dcff"
        side="#9380d6"
        accent="#a89af1"
      />
      <Block
        x={442}
        y={113}
        w={113}
        rows={6}
        color="#fff0d7"
        side="#ed9774"
        accent="#ffac78"
      />
      <Block
        x={591}
        y={203}
        w={102}
        rows={4}
        color="#f2eaff"
        side="#9172cf"
        accent="#a791e8"
      />
      {[110, 160, 235, 280, 346, 392, 421, 570, 612, 655, 681].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} 360) scale(${[0.6, 0.8, 1, 1.35][i % 4]})`}
        >
          <ellipse
            cy="-43"
            rx="26"
            ry={i % 2 ? 57 : 40}
            fill={["#7966ce", "#49358c", "#319c97", "#55c4ad"][i % 4]}
          />
          <path
            d="M0 0v-74m0 44l14-22M0-46l-12-15"
            stroke="#353371"
            strokeWidth="2"
            fill="none"
          />
        </g>
      ))}
      <path
        fill="#433287"
        d="M0 360Q190 310 310 347Q370 300 426 344Q474 322 520 350Q584 284 680 333V360Z"
      />
    </svg>
  );
}
