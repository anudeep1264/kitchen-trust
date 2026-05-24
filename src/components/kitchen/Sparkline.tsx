export function Sparkline({
  values,
  width = 80,
  height = 24,
  tone = "primary",
}: {
  values: number[];
  width?: number;
  height?: number;
  tone?: "primary" | "danger" | "warning" | "success";
}) {
  if (!values.length) {
    return <svg width={width} height={height} aria-hidden />;
  }
  // Oldest first for left-to-right time progression
  const v = [...values].reverse();
  const min = Math.min(...v, 0);
  const max = Math.max(...v, 100);
  const range = max - min || 1;
  const stepX = v.length > 1 ? width / (v.length - 1) : width;
  const points = v.map((val, i) => {
    const x = i * stepX;
    const y = height - ((val - min) / range) * height;
    return [x, y] as const;
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${path} L${width},${height} L0,${height} Z`;
  const stroke =
    tone === "danger" ? "var(--danger)" :
    tone === "warning" ? "var(--warning)" :
    tone === "success" ? "var(--success)" :
    "var(--primary)";
  const last = points[points.length - 1];
  return (
    <svg width={width} height={height} className="overflow-visible" aria-hidden>
      <path d={area} fill={stroke} opacity={0.15} />
      <path d={path} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2} fill={stroke} />
    </svg>
  );
}
