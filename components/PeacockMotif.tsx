export default function PeacockMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Decorative peacock feather illustration"
      className={className}
    >
      {/* radiating feather strands */}
      <g stroke="#004B49" strokeWidth="1.5" opacity="0.35">
        <line x1="200" y1="200" x2="200" y2="20" />
        <line x1="200" y1="200" x2="290" y2="45" />
        <line x1="200" y1="200" x2="355" y2="110" />
        <line x1="200" y1="200" x2="380" y2="200" />
        <line x1="200" y1="200" x2="355" y2="290" />
        <line x1="200" y1="200" x2="290" y2="355" />
        <line x1="200" y1="200" x2="200" y2="380" />
        <line x1="200" y1="200" x2="110" y2="355" />
        <line x1="200" y1="200" x2="45" y2="290" />
        <line x1="200" y1="200" x2="20" y2="200" />
        <line x1="200" y1="200" x2="45" y2="110" />
        <line x1="200" y1="200" x2="110" y2="45" />
      </g>

      {/* small satellite "eyes" */}
      {[
        [200, 60, 0.5],
        [320, 130, 0.45],
        [320, 270, 0.45],
        [200, 340, 0.5],
        [80, 270, 0.45],
        [80, 130, 0.45]
      ].map(([cx, cy, scale], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${scale})`}>
          <ellipse cx="0" cy="0" rx="34" ry="46" fill="#004B49" opacity="0.18" />
          <ellipse cx="0" cy="0" rx="22" ry="30" fill="#C7F8F7" opacity="0.6" />
          <circle cx="0" cy="0" r="10" fill="#C9A227" opacity="0.85" />
        </g>
      ))}

      {/* central eye */}
      <ellipse cx="200" cy="200" rx="70" ry="95" fill="#004B49" />
      <ellipse cx="200" cy="200" rx="52" ry="74" fill="#C7F8F7" />
      <ellipse cx="200" cy="200" rx="34" ry="50" fill="#002D2B" />
      <circle cx="200" cy="200" r="20" fill="#C9A227" />
      <circle cx="200" cy="200" r="8" fill="#D33B36" />
    </svg>
  );
}
