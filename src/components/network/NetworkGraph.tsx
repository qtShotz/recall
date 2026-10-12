"use client";

import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { CLUSTERS, YOU_ID, type Graph, type GraphLink, type GraphNode } from "@/domain/graph";

type SimNode = GraphNode & SimulationNodeDatum;
type SimLink = SimulationLinkDatum<SimNode> & { kind: GraphLink["kind"]; reason?: string };

const W = 390;
const H = 430;
const R = { you: 30, person: 24 };

const clusterStyle = (c: GraphNode["cluster"]) =>
  c === "you" ? { bg: "#111827", fg: "#FFFFFF" } : CLUSTERS.find((k) => k.key === c)!;

/**
 * Lays the graph out once with d3-force (synchronously, so the picture is
 * stable) and draws it as SVG. "You" is pinned to the centre. Drag to pan.
 */
export function NetworkGraph({
  graph,
  selectedId,
  onSelect,
}: {
  graph: Graph;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { nodes, links } = useMemo(() => layout(graph), [graph]);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  // SVG groups can't show the CSS focus ring, so draw one.
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);

  const down = (e: PointerEvent<SVGSVGElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    setPan({ x: d.px + dx, y: d.py + dy });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) onSelect(null); // a plain tap on empty space clears the selection
  };

  const pos = (n: SimNode | string | number) =>
    typeof n === "object" ? { x: n.x ?? 0, y: n.y ?? 0 } : { x: 0, y: 0 };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="group"
      aria-label="Your network. Nodes are buttons; drag to pan."
      className="h-auto w-full touch-none select-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <g transform={`translate(${pan.x} ${pan.y})`}>
        {links.map((l, i) => {
          const a = pos(l.source);
          const b = pos(l.target);
          const suggested = l.kind === "suggested";
          const connected = l.kind === "connected";
          const mid = labelPoint(a, b);
          return (
            <g key={i}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={suggested ? "#F4B740" : connected ? "#0B7A6B" : "#C9CED8"}
                strokeWidth={suggested || connected ? 3 : 2}
                strokeDasharray={suggested ? "6 6" : undefined}
                strokeLinecap="round"
              />
              {suggested && (
                <g transform={`translate(${mid.x} ${mid.y})`} aria-hidden>
                  <rect x={-40} y={-11} width={80} height={22} rx={11} fill="#F4B740" />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700} fill="#7A5200">
                    never met
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {nodes.map((n) => {
          const { bg, fg } = clusterStyle(n.cluster);
          const r = n.id === YOU_ID ? R.you : R.person;
          const selected = n.id === selectedId;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x ?? 0} ${n.y ?? 0})`}
              role="button"
              tabIndex={0}
              aria-label={n.person ? n.person.name : "You"}
              aria-pressed={selected}
              className="cursor-pointer focus:outline-none"
              onFocus={() => setFocusedId(n.id)}
              onBlur={() => setFocusedId(null)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelect(n.id === YOU_ID ? null : selected ? null : n.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(n.id === YOU_ID ? null : selected ? null : n.id);
                }
              }}
            >
              {(selected || focusedId === n.id) && (
                <circle r={r + 5} fill="none" stroke="#0B7A6B" strokeWidth={3} strokeDasharray={selected ? undefined : "4 4"} />
              )}
              <circle r={r} fill={bg} stroke="#fff" strokeWidth={3} />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={n.id === YOU_ID ? 18 : 16}
                fontWeight={700}
                fill={fg}
                style={{ fontFamily: "var(--font-heading), sans-serif" }}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Where to put an edge label: the midpoint, unless that would sit on top
 * of "You" in the centre, in which case slide it along the edge.
 */
function labelPoint(a: { x: number; y: number }, b: { x: number; y: number }) {
  const cx = W / 2;
  const cy = H / 2 - 20;
  const at = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  for (const t of [0.5, 0.3, 0.7, 0.2, 0.8]) {
    const p = at(t);
    if (Math.hypot(p.x - cx, p.y - cy) > R.you + 22) return p;
  }
  return at(0.5);
}

/** Runs the simulation to rest synchronously and returns positioned copies. */
function layout(graph: Graph): { nodes: SimNode[]; links: SimLink[] } {
  const nodes: SimNode[] = graph.nodes.map((n) =>
    n.id === YOU_ID ? { ...n, fx: W / 2, fy: H / 2 - 20 } : { ...n },
  );
  const links: SimLink[] = graph.links.map((l) => ({ ...l }));
  const sim = forceSimulation(nodes)
    .force(
      "link",
      forceLink<SimNode, SimLink>(links)
        .id((d) => d.id)
        .distance((l) => (l.kind === "you" ? 125 : l.kind === "suggested" ? 170 : 110))
        .strength((l) => (l.kind === "suggested" ? 0.05 : 0.6)),
    )
    .force("charge", forceManyBody().strength(-420))
    .force("collide", forceCollide(R.person + 10))
    .force("center", forceCenter(W / 2, H / 2 - 20))
    .stop();
  // Deterministic: the same data always gives the same picture.
  sim.tick(300);
  for (const n of nodes) {
    n.x = Math.min(W - 34, Math.max(34, n.x ?? W / 2));
    n.y = Math.min(H - 34, Math.max(34, n.y ?? H / 2));
  }
  return { nodes, links };
}
