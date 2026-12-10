import { useId } from "react";
import type { Cell } from "@/lib/items.ts";

const INK = "#1d2433";

function shapePath(shape: number, cx: number, cy: number, r: number): string {
  const poly = (n: number, rot: number, rr = (_: number) => r) =>
    Array.from({ length: n }, (_, i) => {
      const a = rot + (i * 2 * Math.PI) / n;
      const R = rr(i);
      return `${(cx + R * Math.cos(a)).toFixed(1)},${(cy + R * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  switch (shape) {
    case 1: return poly(4, Math.PI / 4, () => r * 1.05); // cuadrado
    case 2: return poly(3, -Math.PI / 2, () => r * 1.1); // triángulo
    case 3: return poly(4, 0); // rombo
    case 4: return poly(6, 0); // hexágono
    case 5: return poly(10, -Math.PI / 2, (i) => (i % 2 ? r * 0.45 : r * 1.1)); // estrella
    default: return "";
  }
}

export function CellSvg({ cell, size = 96 }: { cell: Cell | null; size?: number }) {
  const id = "h" + useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!cell) {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Celda vacía">
        <rect x="2" y="2" width="96" height="96" rx="8" fill="#f3f0ff" stroke="#7c5cff" strokeDasharray="6 4" strokeWidth="2" />
        <text x="50" y="62" textAnchor="middle" fontSize="36" fill="#7c5cff" fontWeight="700">?</text>
      </svg>
    );
  }
  const n = cell.count + 1;
  const r = [9, 12.5, 16][cell.size] * (n === 3 ? 0.72 : 1);
  const xs = n === 1 ? [50] : n === 2 ? [32, 68] : [22, 50, 78];
  const fill = cell.fill === 0 ? "none" : cell.fill === 1 ? INK : `url(#${id})`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Figura">
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke={INK} strokeWidth="2.2" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="8" fill="#fff" stroke="#d9dce6" strokeWidth="2" />
      {xs.map((x, i) =>
        cell.shape === 0 ? (
          <circle key={i} cx={x} cy={50} r={r} fill={fill} stroke={INK} strokeWidth="2.5" />
        ) : (
          <polygon key={i} points={shapePath(cell.shape, x, 50, r)} fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        ),
      )}
    </svg>
  );
}

export function PolySvg({ cells, size = 120, color = "#7c5cff" }: { cells: [number, number][]; size?: number; color?: string }) {
  const w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1;
  const dim = Math.max(w, h, 4);
  const u = 100 / (dim + 1);
  const ox = (100 - w * u) / 2, oy = (100 - h * u) / 2;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Pieza">
      <rect x="2" y="2" width="96" height="96" rx="8" fill="#fff" stroke="#d9dce6" strokeWidth="2" />
      {cells.map(([x, y], i) => (
        <rect key={i} x={ox + x * u} y={oy + y * u} width={u} height={u} fill={color} stroke="#fff" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
