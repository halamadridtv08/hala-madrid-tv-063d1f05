export async function fetchAllRows<T>(load: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, pageSize = 500): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await load(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < pageSize) return rows;
  }
}

export const articleKeyFromPath = (path: string) => {
  const match = path.match(/^\/(?:news|article)\/([^/?#]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const cleanPlayerNumbers = (text: string) => text.replace(/\s*\(\s*#\d+\s*\)|\s+#\d+\b/g, '').trim();

export const sessionSegments = <T extends { ts: number }>(events: T[], inactivityMs = 30 * 60 * 1000): T[][] => {
  const sorted = [...events].sort((a, b) => a.ts - b.ts);
  const segments: T[][] = [];
  for (const event of sorted) {
    const current = segments[segments.length - 1];
    if (!current || event.ts - current[current.length - 1].ts > inactivityMs) segments.push([event]);
    else current.push(event);
  }
  return segments;
};