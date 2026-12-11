/* Hand-drawn pieces: SVG filters that make edges wobble like paper cut by hand,
   plus a few sketched illustrations. Jitter is seeded so drawings are stable. */

function rand(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** A slightly wobbly line from (x1,y1) to (x2,y2), like a pencil stroke. */
export function wobble(x1: number, y1: number, x2: number, y2: number, seed = 1, amt = 1.6) {
  const r = rand(seed), j = () => (r() - 0.5) * amt * 2;
  const mx = (x1 + x2) / 2 + j(), my = (y1 + y2) / 2 + j();
  return `M${x1 + j()},${y1 + j()} Q${mx},${my} ${x2 + j()},${y2 + j()}`;
}

export function SketchDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="rough-soft" x="-15%" y="-25%" width="130%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="8" />
          <feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="boil" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3">
            <animate attributeName="seed" values="3;11;21" dur="0.75s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/** Three paint chips fanned out with a pencil lying across them.
    The pencil lines draw themselves, then each chip's paint settles in. */
export function ChipFan({ colors = ["#7f9aab", "#d6a94e", "#b9654a"] }: { colors?: string[] }) {
  const chips = [
    { rot: -14, x: 40, y: 40 },
    { rot: 2, x: 92, y: 22 },
    { rot: 16, x: 146, y: 40 },
  ];
  const line = (d: string, delay: number, cls = "ink") => (
    <path d={d} className={`${cls} draw`} pathLength={1} style={{ "--d": `${delay}s` } as React.CSSProperties} />
  );
  return (
    <svg className="fan" viewBox="0 0 320 230" role="img" aria-label="A drawing of three paint chips and a pencil">
      {chips.map((c, i) => (
        <g key={i} className="fanchip" style={{ "--i": i } as React.CSSProperties}>
          <g transform={`rotate(${c.rot} ${c.x + 60} ${c.y + 150})`}>
            <g filter="url(#rough)">
              <rect x={c.x} y={c.y} width="120" height="150" fill="#fdfcf9" className="fade" style={{ "--d": `${0.2 + i * 0.25}s` } as React.CSSProperties} />
              <rect x={c.x + 8} y={c.y + 8} width="104" height="92" fill={colors[i]} className="paintin" style={{ "--d": `${0.9 + i * 0.25}s` } as React.CSSProperties} />
            </g>
            {line(wobble(c.x, c.y, c.x + 120, c.y, i + 2), 0.1 + i * 0.25)}
            {line(wobble(c.x + 120, c.y, c.x + 120, c.y + 150, i + 5), 0.25 + i * 0.25)}
            {line(wobble(c.x + 120, c.y + 150, c.x, c.y + 150, i + 9), 0.4 + i * 0.25)}
            {line(wobble(c.x, c.y + 150, c.x, c.y, i + 13), 0.55 + i * 0.25)}
            {line(wobble(c.x + 14, c.y + 118, c.x + 70, c.y + 118, i + 21, 1), 1.2 + i * 0.25, "ink thin")}
            {line(wobble(c.x + 14, c.y + 132, c.x + 52, c.y + 132, i + 23, 1), 1.3 + i * 0.25, "ink thin")}
          </g>
        </g>
      ))}
      <g className="pencil">
        <g transform="translate(6 -24) rotate(-20 230 190)">
          {line(wobble(150, 186, 292, 186, 31), 1.6)}
          {line(wobble(150, 200, 292, 200, 33), 1.7)}
          {line("M150,186 L128,193 L150,200", 1.85)}
          <path d="M134,191 L128,193 L134,195" className="ink fade" fill="#3a3936" style={{ "--d": "2s" } as React.CSSProperties} />
          {line(wobble(292, 186, 292, 200, 35, 0.6), 1.9)}
          {line(wobble(278, 186, 278, 200, 37, 0.6), 1.95, "ink thin")}
        </g>
      </g>
    </svg>
  );
}

/** A hand-drawn arrow, pointing right unless flipped. */
export function Arrow({ left = false }: { left?: boolean }) {
  return (
    <svg className="arrow" viewBox="0 0 44 18" aria-hidden="true" style={left ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M2,10 C12,8 24,11 38,8" className="ink draw" pathLength={1} />
      <path d="M30,2 C33,5 36,7 39,8 C35,10 33,13 31,16" className="ink draw" pathLength={1} style={{ "--d": ".25s" } as React.CSSProperties} />
    </svg>
  );
}

/** Progress dots drawn as little pencil circles; the current one is filled in. */
export function Dots({ n, at }: { n: number; at: number }) {
  return (
    <span className="dots" aria-label={`Step ${at + 1} of ${n}`}>
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox="0 0 14 14" aria-hidden="true">
          <path d="M7,1.5 C10.5,1.2 12.8,4 12.5,7.2 C12.2,10.6 9.6,12.7 6.6,12.5 C3.4,12.3 1.4,9.8 1.6,6.8 C1.8,3.9 4,1.7 7.4,1.9" className="ink thin" />
          {i === at && <path d="M4.5,4.5 L9,3.8 L3.5,7 L10.5,5.8 L3.6,9.6 L10,8.6 L5.5,11" className="ink thin draw" pathLength={1} style={{ "--d": ".1s" } as React.CSSProperties} />}
        </svg>
      ))}
    </span>
  );
}

/** A 3x3 grid drawn with wobbly pencil lines, sized to its box. */
export function SketchGrid() {
  const lines = [0, 1, 2, 3].flatMap((i) => [
    wobble(i * 100, -2, i * 100, 302, i + 40, 2.4),
    wobble(-2, i * 100, 302, i * 100, i + 60, 2.4),
  ]);
  return (
    <svg className="sgrid" viewBox="-4 -4 308 308" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((d, i) => <path key={i} d={d} className="ink draw" pathLength={1} vectorEffect="non-scaling-stroke" style={{ "--d": `${0.1 + i * 0.08}s` } as React.CSSProperties} />)}
    </svg>
  );
}
