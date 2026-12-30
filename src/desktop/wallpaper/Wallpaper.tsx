import { memo } from "react";
import { useWallpaperEdges } from "./useWallpaperEdges";
import "./wallpaper.css";

function noise(i: number) {
  const n = Math.sin(i * 123.456) * 1324;
  return n - Math.floor(n);
}

function city(row: number) {
  let skyline = "";
  const lights = ["", ""];
  for (let x = 0; x < 1600;) {
    const seed = x + row * 103;
    const width = Math.round(10 + noise(seed) * 22);
    const y = Math.round(746 + row * 44 - noise(seed + 1) ** 3 * 52);
    skyline += `M${x} ${y}h${width}V1000H${x}Z`;
    if (noise(seed + 2) > 0.35) lights[x % 2] += `M${x + 4} ${y + 9}h4v3h-4Z`;
    x += width;
  }
  return (
    <g key={row} opacity={row ? 1 : 0.55}>
      <path d={skyline} fill="var(--city, light-dark(#554779,#272447))" />
      <path className="windows" d={lights[0]} />
      <path className="windows flicker" d={lights[1]} />
    </g>
  );
}

export default memo(function Wallpaper({
  minute,
  preview,
}: {
  minute: number;
  preview: boolean;
}) {
  const hour = minute / 60;
  const phase =
    hour < 5 || hour >= 20
      ? "night"
      : hour < 8
        ? "sunrise"
        : hour < 17
          ? "day"
          : "sunset";
  const wallpaper = useWallpaperEdges(phase);
  // The sun and moon follow separate arcs between the same two horizons.
  const progress = phase === "night" ? ((hour + 4) % 24) / 9 : (hour - 5) / 15;
  const elevation = Math.sin(Math.PI * progress);
  const y = Math.round(525 - elevation * 255);

  return (
    <svg
      ref={wallpaper}
      className="wallpaper"
      data-phase={phase}
      data-preview={preview}
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--sky-top)" />
          <stop
            offset=".48"
            stopColor="var(--sky-middle, light-dark(#f6acb4,#815682))"
          />
          <stop
            offset=".69"
            stopColor="var(--horizon, light-dark(#ffc28e,#bc7186))"
          />
        </linearGradient>
        <linearGradient id="rock" x2="0" y2="1">
          <stop stopColor="var(--peak, light-dark(#666398,#181e48))" />
          <stop
            offset="1"
            stopColor="var(--foot, light-dark(#efadb0,#686498))"
          />
        </linearGradient>
        <radialGradient id="shine">
          <stop stopColor="#fff4bb" stopOpacity=".6" />
          <stop offset="1" stopColor="#fff1cd" stopOpacity="0" />
        </radialGradient>
        <g id="tier">
          <path d="M-65 0H65V114H-65ZM-88 52H88V62H-88Z" />
          <path d="M-133 -9Q-82 7 0 -32Q82 7 133 -9Q117 25 0 23Q-117 25 -133 -9Z" />
          <path
            fill="light-dark(#c57972,#f9bc83)"
            d="M-40 29h15v14h-15ZM-7 29H7v14H-7ZM25 29h15v14H25Z"
          />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h1600v1000H0Z" />
      <g className="stars" fill="white">
        {Array.from({ length: 145 }, (_, i) => (
          <circle
            key={i}
            cx={noise(i) * 1600}
            cy={noise(i + 300) * 440}
            r={noise(i + 900) * 1.6}
          />
        ))}
      </g>
      <g className="orb">
        <g
          className="celestial"
          style={{ transform: `translate(985px, ${y}px)` }}
        >
          <circle className="halo" r="220" fill="url(#shine)" />
          <circle r={phase === "night" ? 42 : 56} fill="var(--disc, #fff5db)" />
        </g>
      </g>
      {phase === "night" && (
        <path className="shooting-star" fill="white" d="M0 0L125 -54 4 3Z" />
      )}
      {phase === "day" && (
        <g
          className="birds"
          fill="none"
          stroke="#424268"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={`translate(${i * 38} ${i === 1 ? -18 : 0})`}
              d="M-12 -4Q-4 -5 0 2Q5 -5 12 -4"
            />
          ))}
        </g>
      )}
      <g className="fuji">
        <path
          fill="url(#rock)"
          d="M-300 603Q201 503 551 233l25 1 17-5 24 4 41-4Q990 505 1440 613V1000H-300Z"
        />
        <path
          fill="#343f72"
          opacity=".16"
          d="M632 256Q857 470 1190 587L909 504 949 535 746 429 793 471 665 366 691 423 608 280Z"
        />
        <path
          fill="light-dark(#ffe6db,#bdccef)"
          d="M309 390Q435 324 551 233l25 1 17-5 24 4 41-4Q779 330 877 388L739 317 778 362 683 299 724 366 648 304 673 379 618 310 603 347 589 319 526 402 558 327 495 373 533 311 407 399 460 338Z"
        />
        <path
          fill="light-dark(#c7add0,#6875a7)"
          d="M658 229Q779 330 877 388L739 317 778 362 683 299 724 366 648 304 673 379 618 310 646 264 621 271ZM566 245L462 351 533 311 512 334 578 275 547 293ZM589 319L561 358 614 257Z"
        />
      </g>
      <g className="clouds" fill="light-dark(#fff9ed,#b1a3cd)" opacity=".27">
        <path d="M-80 441Q80 416 170 427Q256 393 320 426L552 439ZM630 498L786 483Q844 448 945 478Q1010 473 1160 498ZM64 188L233 170 418 184Z" />
      </g>
      <path
        fill="var(--ridge, light-dark(#94739b,#514474))"
        d="M0 563Q185 577 395 667T967 638Q1310 511 1600 564V1000H0Z"
      />
      <path
        fill="var(--hills, light-dark(#736090,#403664))"
        d="M0 619Q347 592 659 705T1248 654L1600 580V1000H0Z"
      />
      {[0, 1].map(city)}
      <g
        className="pagoda"
        fill="var(--foreground)"
      >
        <path d="M-62 330H62V520H-62Z" />
        <path d="M-5 0L0 -143 5 0ZM-20 -71H20L0 -110Z" />
        {[0, 1, 2, 3, 4].map((i) => (
          <use
            key={i}
            href="#tier"
            transform={`translate(0 ${i * 68}) scale(${0.64 + i * 0.08})`}
          />
        ))}
      </g>
      <path
        fill="var(--foreground)"
        d="M0 744Q315 792 530 861T1120 803Q1350 732 1600 711V1000H0Z"
      />
    </svg>
  );
});
