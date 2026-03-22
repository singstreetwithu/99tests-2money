const getPoint = (index, total, value, radius, center) => {
  const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
  const currentRadius = (value / 100) * radius;

  return {
    x: center + Math.cos(angle) * currentRadius,
    y: center + Math.sin(angle) * currentRadius,
  };
};

const getLabelPoint = (index, total, radius, center) => {
  const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
  return {
    x: center + Math.cos(angle) * (radius + 20),
    y: center + Math.sin(angle) * (radius + 20),
  };
};

export default function RadarChart({ data }) {
  const size = 280;
  const center = size / 2;
  const radius = 92;
  const levels = [25, 50, 75, 100];
  const polygon = data
    .map((item, index) => {
      const point = getPoint(index, data.length, item.value, radius, center);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-[280px] w-[280px]">
      <defs>
        <linearGradient id="radar-fill" x1="0%" x2="100%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(212,175,55,0.45)" />
          <stop offset="100%" stopColor="rgba(50,255,157,0.18)" />
        </linearGradient>
      </defs>

      {levels.map((level) => (
        <polygon
          key={level}
          points={data
            .map((_, index) => {
              const point = getPoint(index, data.length, level, radius, center);
              return `${point.x},${point.y}`;
            })
            .join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
        />
      ))}

      {data.map((item, index) => {
        const point = getPoint(index, data.length, 100, radius, center);
        const label = getLabelPoint(index, data.length, radius, center);
        return (
          <g key={item.key}>
            <line
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
              stroke="rgba(255,255,255,0.12)"
            />
            <text
              x={label.x}
              y={label.y}
              fill="rgba(255,255,255,0.78)"
              fontSize="11"
              textAnchor="middle"
            >
              {item.label}
            </text>
            <text
              x={label.x}
              y={label.y + 14}
              fill="#32ff9d"
              fontSize="12"
              textAnchor="middle"
            >
              {item.value}
            </text>
          </g>
        );
      })}

      <polygon points={polygon} fill="url(#radar-fill)" stroke="#d4af37" strokeWidth="2.5" />
      {data.map((item, index) => {
        const point = getPoint(index, data.length, item.value, radius, center);
        return <circle key={item.key} cx={point.x} cy={point.y} r="4" fill="#32ff9d" />;
      })}
    </svg>
  );
}
