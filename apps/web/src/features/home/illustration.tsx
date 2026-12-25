export function StudyLandscape() {
  return (
    <svg aria-hidden viewBox="0 0 580 410" className="landscape" fill="none">
      <defs>
        <linearGradient id="hill" x2="0" y2="1">
          <stop stopColor="#aaaafa" />
          <stop offset="1" stopColor="#716aca" />
        </linearGradient>
        <linearGradient id="cover">
          <stop stopColor="#282083" />
          <stop offset="1" stopColor="#5949de" />
        </linearGradient>
        <linearGradient id="paper">
          <stop stopColor="#fffefa" />
          <stop offset=".85" stopColor="#edeaff" />
          <stop offset="1" stopColor="#c2c2ee" />
        </linearGradient>
      </defs>
      <circle cx="333" cy="175" r="132" fill="#ffce79" />
      <path d="M55 245Q192 126 310 201T548 186L535 287H55Z" fill="#c4c4ff" />
      <path
        d="M90 235Q169 186 250 212T430 206T551 228L531 295H81Z"
        fill="url(#hill)"
      />
      <g fill="#6158b1">
        {[
          [289, 54, 1],
          [391, 120, 0.67],
          [236, 142, 0.56],
        ].map(([x, y, s]) => (
          <g
            key={x}
            transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
          >
            <path d="M-62 220Q-56 70 -21 41H21Q56 70 62 220Z" />
            {Array.from({ length: 22 }, (_, i) => (
              <path
                key={i}
                d={
                  "M-" +
                  (30 + Math.sqrt(i) * 7) +
                  " " +
                  (51 + i * 7) +
                  "h" +
                  (60 + Math.sqrt(i) * 14)
                }
                stroke="#9389dd"
                strokeWidth="2"
              />
            ))}
            <path d="M-16 210L-9 42H9L16 210M-27 42v-8l11-6h32l11 6v8M-10 28l10-17 10 17" />
            <path d="M0 23V-9" stroke="#6158b1" strokeWidth="3" />
            <path d="M1 -9l31 5L1 2" fill="#f58f36" />
          </g>
        ))}
      </g>
      <g stroke="#36316e" strokeLinecap="round" strokeWidth="3">
        {[
          [133, 102],
          [172, 81],
          [453, 97],
          [485, 121],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={"translate(" + x + " " + y + ")"}
            d="M0 0q9 0 12 7 4-9 15-11"
          />
        ))}
      </g>
      <ellipse
        cx="293"
        cy="361"
        rx="242"
        ry="16"
        fill="#38309d"
        opacity=".16"
      />
      <g transform="translate(422 245)" stroke="#352e86" strokeWidth="5">
        <circle r="109" strokeWidth="11" fill="#cbc9ff" />
        <circle r="96" />
        <circle
          r="102"
          stroke="#afa7ff"
          strokeDasharray="2 7"
          strokeWidth="4"
        />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={"rotate(" + 45 * i + ")"}>
            <path d="M0 0V-114M0 0L37 -89" />
            <path d="M0 -16L-11 -55 0 -91 11 -55Z" fill="#5148bb" />
            <circle cy="-55" r="7" fill="#ffcf7a" strokeWidth="3" />
            <path d="M-9 -93l9 -14 9 14" fill="#352e86" />
          </g>
        ))}
        <circle r="24" fill="#7569df" />
        <circle r="13" fill="#ffca6c" />
      </g>
      <g transform="translate(55 298)">
        <path d="M34 0h314v66H34Q-3 66 0 33T34 0" fill="url(#cover)" />
        <path d="M57 8h284q-8 24 0 49H57q-26-24 0-49" fill="url(#paper)" />
        <path
          d="M67 22h237M54 33h271M69 45h242"
          stroke="#c8c5ee"
          strokeWidth="2"
        />
        <path d="M52 0H35Q3 32 35 66H52Q20 32 52 0" fill="#7265ed" />
        <path d="M254 22h31v56l-16-11-15 11" fill="#f49b32" />
      </g>
      <g transform="translate(109 237) rotate(2)">
        <rect width="285" height="57" rx="10" fill="#ea8633" />
        <path d="M6 8h204q18 21 0 41H6Q14 28 6 8" fill="url(#paper)" />
        <path d="M24 20h171M42 32h160" stroke="#d2cce1" strokeWidth="2" />
        <path d="M235 0v57m12-57v57" stroke="#ffd483" strokeWidth="5" />
      </g>
      <g transform="translate(34 170) rotate(-4)">
        <path d="M5 14h335v76q-87-23-167 6Q84 65 5 88Z" fill="#30287d" />
        <path
          d="M4 4q89-17 168 23Q246-9 340 4l-12 74q-78-13-156 12Q85 62 16 78Z"
          fill="url(#paper)"
        />
        <path d="M172 27Q250-14 330 0l-15 65q-80-9-143 25Z" fill="#fffdf8" />
        <path d="M172 27Q96-14 15 0l15 65q80-9 142 25Z" fill="#fff" />
        {[14, 25, 36, 47].map((y) => (
          <path
            key={y}
            transform={"translate(0 " + y + ")"}
            d="M47 0q50-1 100 19M193 19q45-19 102-19"
            stroke="#cfcee8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </g>
      <g transform="translate(236 222) rotate(-35)">
        <path d="M0 0l33-10h158v20H33Z" fill="#ffc150" />
        <path d="M0 0l33-10v20Z" fill="#ffe2bb" />
        <path d="M0 0l14-5V5Z" fill="#292664" />
        <path d="M33 3h144v7H33" fill="#ed9035" />
        <path d="M186-10h15q10 10 0 20h-15" fill="#ef7875" />
        <path d="M175-10h13v20h-13" fill="#514295" />
      </g>
    </svg>
  );
}
