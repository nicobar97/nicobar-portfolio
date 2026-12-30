import { memo } from "react";
function noise(i: number) {
  const n = Math.sin(i * 123.456) * 1324;
  return n - Math.floor(n);
}
export default memo(function Wallpaper() {
  return (
    <svg
      className="wallpaper"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--zenith)" />
          <stop offset=".46" stopColor="var(--dusk)" />
          <stop offset=".7" stopColor="#ffc28e" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#ffedba" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffb88c" stopOpacity="0" />
        </radialGradient>
        <path
          id="pine"
          d="M0 0l-3 15 1-1-4 12 3-2-6 14 4-2-6 13 10-3v7h2v-7l10 3-6-13 4 2-6-14 3 2-4-12 1 1Z"
        />
      </defs>
      <path fill="url(#sky)" d="M0 0h1600v1000H0z" />
      {Array.from({ length: 190 }, (_, i) => (
        <circle
          key={i}
          className={i % 7 === 0 ? "twinkle" : undefined}
          style={{ animationDelay: -noise(i) * 5 + "s" }}
          cx={noise(i) * 1600}
          cy={noise(i + 300) * 450}
          r={noise(i + 900) * 1.6}
          fill="white"
          opacity=".65"
        />
      ))}
      <path className="meteor" d="M0 0L118 -42 4 3Z" fill="white" />
      <circle className="glow" cx="1270" cy="440" r="330" fill="url(#halo)" />
      <circle cx="1270" cy="440" r="78" fill="#fff1ce" />
      {["#ae799d", "#805f93", "#51487c", "#302e59", "#191c3b"].map(
        (fill, k) => {
          const points = Array.from({ length: 401 }, (_, i) => {
            const x = i * 4;
            const y =
              600 +
              k * 85 -
              Math.abs(x - 800) * 0.22 +
              Math.sin(x / 112 + k * 4) * 45 +
              Math.sin(x / 37 + k) * 13 +
              noise(i + k) * 7;
            return [x, y];
          });
          return (
            <g key={fill} fill={fill}>
              <polygon points={points.join(" ") + " 1600,1000 0,1000"} />
              {k >= 2 &&
                points.map(([x, y], i) => {
                  const scale = (0.2 + noise(i * 3 + k)) * (k - 1) ** 2 * 0.23;
                  return (
                    <use
                      key={i}
                      href="#pine"
                      transform={
                        "translate(" +
                        x +
                        " " +
                        (y - scale * 42) +
                        ") scale(" +
                        scale +
                        ")"
                      }
                    />
                  );
                })}
            </g>
          );
        },
      )}
    </svg>
  );
});
