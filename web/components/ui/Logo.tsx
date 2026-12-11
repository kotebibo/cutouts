/** The Cutouts mark: a paper-doll chain, three identical figures (round head, rounded body) joined by one strip at arm
 *  height, one flat amber shape (owner's brand brief). About 44 x 18. */
export default function Logo({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 44 18"
      width="44"
      height="18"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <g fill="var(--amber, #FFD31A)">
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
