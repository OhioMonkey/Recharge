import type { ImpactPoint } from "@/lib/impact";
import { formatCurrency, formatPounds } from "@/lib/format";

export function ImpactChart({ points }: { points: ImpactPoint[] }) {
  if (points.length === 0) {
    return (
      <p className="px-5 py-10 text-sm leading-relaxed text-muted">
        Log a device and this chart will show estimated pounds diverted over time.
      </p>
    );
  }

  const width = 640;
  const height = 220;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 16;
  const padBottom = 36;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;
  const max = Math.max(...points.map((point) => point.pounds), 1);
  const slot = innerWidth / Math.max(points.length, 6);

  return (
    <div className="px-3 pt-4 pb-2 sm:px-5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby="impact-chart-title impact-chart-desc"
        className="h-56 w-full"
      >
        <title id="impact-chart-title">Estimated pounds diverted over time</title>
        <desc id="impact-chart-desc">
          Cumulative typical weight of logged devices, grouped by day. These are estimates.
        </desc>
        <line
          x1={padLeft}
          y1={padTop + innerHeight}
          x2={width - padRight}
          y2={padTop + innerHeight}
          stroke="#e3e7e4"
          strokeWidth="1"
        />
        {points.map((point, index) => {
          const barHeight = Math.max(4, (point.pounds / max) * innerHeight);
          const barWidth = Math.min(48, slot * 0.62);
          const x = padLeft + slot * index + (slot - barWidth) / 2;
          const y = padTop + innerHeight - barHeight;
          const latest = index === points.length - 1;
          return (
            <g key={point.isoDate}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="6"
                fill={latest ? "#d6f26a" : "#0f5c3d"}
                stroke={latest ? "#0f5c3d" : "none"}
                strokeWidth={latest ? 2 : 0}
              />
              <text
                x={x + barWidth / 2}
                y={height - 14}
                textAnchor="middle"
                fill="#5c6560"
                fontSize="12"
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
      {/* Clip the accessible table. sr-only on the table itself widens the page. */}
      <div className="sr-only">
        <table>
          <caption>Cumulative estimated pounds and logged value by day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Pounds</th>
              <th scope="col">Estimated value</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.isoDate}>
                <th scope="row">{point.label}</th>
                <td>{formatPounds(point.pounds)}</td>
                <td>{formatCurrency(point.dollars)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
