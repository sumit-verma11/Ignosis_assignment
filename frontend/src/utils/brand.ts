const PALETTE = [
  '#E63946', '#457B9D', '#2A9D8F', '#E9C46A',
  '#F4A261', '#264653', '#6A4C93', '#1982C4',
  '#8AC926', '#FF595E', '#6A994E', '#BC6C25',
];

export function getBrandColor(brand: string): string {
  // Hash the full brand string for consistent color across multi-char codes
  let hash = 0;
  for (let i = 0; i < brand.length; i++) hash = (hash * 31 + brand.charCodeAt(i)) & 0xffff;
  return PALETTE[hash % PALETTE.length];
}

export function brandLabel(brand: string): string {
  return brand.slice(0, 3);
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 100) / 10}k`;
  return String(n);
}
