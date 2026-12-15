// The Cutouts mark (web/components/ui/Logo.tsx): a paper-doll chain, three figures joined at arm height.
export function Logo({ size = 44, color = "#ffd31a" }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 44 18" width={size} height={(size * 18) / 44}>
      <g fill={color}>
        <rect x="0.5" y="7.2" width="43" height="2.6" rx="1.3" />
        {[7, 22, 37].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="3.3" r="2.8" />
            <rect x={cx - 3.4} y="6.4" width="6.8" height="11.2" rx="3.4" />
          </g>
        ))}
      </g>
    </svg>
  );
}
