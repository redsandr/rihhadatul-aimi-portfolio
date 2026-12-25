import { useEffect, useRef } from "react";
import { claims, receipts } from "./content.js";
import { islandRadius } from "./world/kit.js";
import { RECEIPT_SPOTS, STATIONS } from "./world/scenery.js";

const shore = (inset) =>
  Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r = islandRadius(a) - inset;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("") + "Z";
const sand = shore(0);
const grass = shore(3.2);

// The world moves the arrow directly, so React doesn't render every frame.
export function IslandMap({ progress, tick }) {
  const me = useRef(null);
  useEffect(() => {
    tick.current = (x, z, angle) =>
      me.current?.setAttribute(
        "transform",
        `translate(${x.toFixed(2)} ${z.toFixed(2)}) rotate(${((-angle * 180) / Math.PI + 180).toFixed(1)})`,
      );
    return () => (tick.current = null);
  }, []);
  const [lx, lz] = STATIONS.lighthouse.center;
  return (
    <svg className="island-map" viewBox="-34 -33 68 71" aria-hidden="true">
      <path d="M-1.6 24h3.2v12.4h-3.2z" fill="#a87850" />
      <path d={sand} fill="#ecd9b2" />
      <path d={grass} fill="#b4c487" />
      <path d={`M${lx - 1.8} ${lz + 2.2}l1-5.4h1.6l1 5.4z`} fill="#26241f" />
      {claims.map((c) => {
        const done = progress.done.includes(c.id);
        const [x, z] = STATIONS[c.id].spot;
        return (
          <circle
            key={c.id}
            cx={x}
            cy={z}
            r="2.5"
            fill={done ? "#c9281c" : "#fffaf0"}
            stroke="#c9281c"
            strokeWidth="1.2"
          />
        );
      })}
      {receipts
        .filter((r) => !progress.receipts.includes(r.id))
        .map((r) => {
          const [x, z] = RECEIPT_SPOTS[r.id];
          return (
            <rect
              key={r.id}
              x={x - 1}
              y={z - 1.4}
              width="2"
              height="2.8"
              fill="#fffaf0"
              stroke="#26241f"
              strokeWidth=".7"
            />
          );
        })}
      <g ref={me}>
        <path
          d="M0-3.6 2.7 2.9 0 1.6-2.7 2.9Z"
          fill="#26241f"
          stroke="#fffaf0"
          strokeWidth=".9"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
