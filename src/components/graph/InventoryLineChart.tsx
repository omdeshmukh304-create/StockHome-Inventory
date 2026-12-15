"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { computeXFractions, type SeriesPoint } from "@/lib/graph";
import { formatTimestamp } from "@/lib/format";

/** Status steps from the data-viz palette (good / critical). */
export const GRAPH_GREEN = "#0aac23";
export const GRAPH_RED = "#dc3c3d";

const HEIGHT = 200;
const MARGIN = { top: 16, right: 16, bottom: 30, left: 40 };
const Y_TICKS = 4;
const GRID = "#e2e8e5";
const MUTED = "#5b6b65";

type InventoryLineChartProps = {
  name: string;
  points: SeriesPoint[];
  threshold: number;
};

function formatAxisTime(iso: string | null) {
  if (!iso) {
    return "";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Responsive SVG line chart. Measures its container, so it resizes with the layout.
 * Segments turn red once the quantity is at or below the threshold.
 */
export function InventoryLineChart({
  name,
  points,
  threshold,
}: InventoryLineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(220, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = points.length;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const maxQuantity = Math.max(0, ...points.map((point) => point.quantity));
  // Multiple of Y_TICKS so every tick is a whole number of units.
  const yMax = Math.max(Y_TICKS, Math.ceil(maxQuantity / Y_TICKS) * Y_TICKS);
  const xFractions = computeXFractions(points);

  const xAt = (index: number) => MARGIN.left + xFractions[index] * plotWidth;
  const yAt = (quantity: number) =>
    MARGIN.top + plotHeight - (quantity / yMax) * plotHeight;
  const colorFor = (quantity: number) =>
    quantity <= threshold ? GRAPH_RED : GRAPH_GREEN;

  function nearestIndex(offsetX: number) {
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    xFractions.forEach((fraction, index) => {
      const distance = Math.abs(fraction * plotWidth - offsetX);
      if (distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    });
    return best;
  }

  function handlePointerMove(event: PointerEvent<SVGRectElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setHoverIndex(nearestIndex(event.clientX - bounds.left));
  }

  function handleKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const current = hoverIndex ?? count - 1;
    const delta = event.key === "ArrowRight" ? 1 : -1;
    setHoverIndex(Math.min(count - 1, Math.max(0, current + delta)));
  }

  if (count === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted">
        No readings yet for this item.
      </p>
    );
  }

  const ticks = Array.from(
    { length: Y_TICKS + 1 },
    (_, step) => (step * yMax) / Y_TICKS,
  );
  const hovered = hoverIndex !== null ? points[hoverIndex] : null;
  const hoverX = hoverIndex !== null ? xAt(hoverIndex) : 0;
  const hoverY = hovered ? yAt(hovered.quantity) : 0;
  const tooltipLeft = Math.min(Math.max(hoverX, 72), width - 72);

  return (
    <div ref={containerRef} className="w-full min-w-0">
      {/* Fixed-height box; the SVG is absolutely positioned so its pixel width never feeds back into the layout. */}
      <div className="relative w-full" style={{ height: HEIGHT }}>
        <svg
          role="group"
          aria-label={`${name} quantity over time, ${count} readings. Use arrow keys to inspect points.`}
          tabIndex={0}
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="absolute left-0 top-0 touch-none overflow-visible rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          onKeyDown={handleKeyDown}
          onFocus={() => setHoverIndex(count - 1)}
          onBlur={() => setHoverIndex(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={yAt(tick)}
                y2={yAt(tick)}
                stroke={GRID}
                strokeWidth={1}
              />
              <text
                x={MARGIN.left - 8}
                y={yAt(tick) + 4}
                textAnchor="end"
                fontSize={11}
                fill={MUTED}
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Alert threshold: solid hairline with its value. */}
          <line
            x1={MARGIN.left}
            x2={width - MARGIN.right}
            y1={yAt(threshold)}
            y2={yAt(threshold)}
            stroke={GRAPH_RED}
            strokeOpacity={0.5}
            strokeWidth={1}
          />
          <text
            x={width - MARGIN.right}
            y={yAt(threshold) - 4}
            textAnchor="end"
            fontSize={11}
            fill={MUTED}
          >
            Alert at {threshold}
          </text>

          {points.slice(1).map((point, offset) => {
            const previous = points[offset];
            // A segment is red when it ends at or below the threshold, so the line turns red on a downward cross.
            return (
              <line
                key={`segment-${offset}`}
                x1={xAt(offset)}
                y1={yAt(previous.quantity)}
                x2={xAt(offset + 1)}
                y2={yAt(point.quantity)}
                stroke={colorFor(point.quantity)}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            );
          })}

          {points.map((point, index) =>
            index === count - 1 ? null : (
              <circle
                key={`point-${index}`}
                cx={xAt(index)}
                cy={yAt(point.quantity)}
                r={2.5}
                fill={colorFor(point.quantity)}
              />
            ),
          )}

          {/* Latest reading, emphasised. */}
          <circle
            cx={xAt(count - 1)}
            cy={yAt(points[count - 1].quantity)}
            r={4.5}
            fill={colorFor(points[count - 1].quantity)}
            stroke="#ffffff"
            strokeWidth={2}
          />

          {hovered ? (
            <g pointerEvents="none">
              <line
                x1={hoverX}
                x2={hoverX}
                y1={MARGIN.top}
                y2={MARGIN.top + plotHeight}
                stroke={MUTED}
                strokeWidth={1}
              />
              <circle
                cx={hoverX}
                cy={hoverY}
                r={5}
                fill={colorFor(hovered.quantity)}
                stroke="#ffffff"
                strokeWidth={2}
              />
            </g>
          ) : null}

          <text
            x={MARGIN.left}
            y={HEIGHT - 8}
            textAnchor="start"
            fontSize={11}
            fill={MUTED}
          >
            {formatAxisTime(points[0].at)}
          </text>
          {count > 1 ? (
            <text
              x={width - MARGIN.right}
              y={HEIGHT - 8}
              textAnchor="end"
              fontSize={11}
              fill={MUTED}
            >
              {formatAxisTime(points[count - 1].at)}
            </text>
          ) : null}

          {/* Transparent hit area covering the plot, so the pointer only has to be near a point. */}
          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={Math.max(plotWidth, 0)}
            height={plotHeight}
            fill="transparent"
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerMove}
            onPointerLeave={() => setHoverIndex(null)}
          />
        </svg>

        {hovered ? (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-md"
            style={{ left: tooltipLeft }}
          >
            <p className="text-sm font-semibold text-foreground">
              {hovered.quantity} {hovered.quantity === 1 ? "unit" : "units"}
            </p>
            <p className="mt-0.5 text-muted">
              Updated {formatTimestamp(hovered.at)}
            </p>
          </div>
        ) : null}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-accent">
          View data table ({count} {count === 1 ? "reading" : "readings"})
        </summary>
        <div className="mt-2 max-h-48 overflow-auto rounded-lg border border-line">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-background text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Updated</th>
                <th className="px-3 py-2 text-right font-medium">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((point, index) => (
                <tr key={`row-${index}`} className="border-t border-line">
                  <td className="px-3 py-2">{formatTimestamp(point.at)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {point.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
