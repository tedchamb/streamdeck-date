export function dateImage(date: Date): string {
  const month = date.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">
    <rect x="3" y="3" width="138" height="138" rx="18" fill="#FAFAFC"/>
    <path d="M3 21A18 18 0 0 1 21 3H123A18 18 0 0 1 141 21V50H3Z" fill="#D6223E"/>
    <g font-family="Arial" font-weight="bold" text-anchor="middle">
      <text x="72" y="40" font-size="36" fill="#FFFFFF">${month}</text>
      <text x="72" y="129" font-size="96" fill="#151B26">${date.getDate()}</text>
    </g>
  </svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function millisecondsUntilMidnight(now: Date): number {
  const tomorrow = new Date(now);
  return tomorrow.setHours(24, 0, 0, 0) - now.getTime();
}
