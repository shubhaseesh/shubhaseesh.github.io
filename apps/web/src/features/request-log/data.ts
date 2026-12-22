export type Entry = {
  id: number;
  time: string;
  method: string;
  path: string;
  status: number;
  ms: number;
};

export type SortKey = "id" | "path" | "status" | "ms";
export type Query = { text: string; status: string; sort: SortKey; descending: boolean };

const paths = [
  "/",
  "/work",
  "/api/search",
  "/api/users",
  "/api/orders",
  "/api/invoices",
  "/login",
  "/assets/app.js",
];
const statuses = [200, 200, 200, 200, 200, 200, 201, 304, 404, 500];

/** The same seed gives the same rows every time, so the page and the tests agree. */
export function makeEntries(count: number): Entry[] {
  let seed = 7;
  const random = (max: number) => {
    seed = (seed * 16807) % 2147483647;
    return seed % max;
  };
  const pad = (n: number) => String(n).padStart(2, "0");

  return Array.from({ length: count }, (_, i) => {
    const second = Math.floor((i * 86400) / count);
    const base = paths[random(paths.length)] ?? "/";
    const hasId = /users|orders|invoices/.test(base);
    return {
      id: i + 1,
      time: `${pad(Math.floor(second / 3600))}:${pad(Math.floor(second / 60) % 60)}:${pad(second % 60)}`,
      method: hasId && random(4) === 0 ? "POST" : "GET",
      path: hasId ? `${base}/${1000 + random(9000)}` : base,
      status: statuses[random(statuses.length)] ?? 200,
      ms: 4 + random(60) + (random(20) === 0 ? random(2000) : 0),
    };
  });
}

export function runQuery(entries: Entry[], { text, status, sort, descending }: Query): Entry[] {
  const needle = text.trim().toLowerCase();
  const direction = descending ? -1 : 1;
  return entries
    .filter(
      (entry) =>
        (status === "all" || String(entry.status).startsWith(status)) &&
        (needle === "" || `${entry.method} ${entry.path}`.toLowerCase().includes(needle)),
    )
    .sort((a, b) => {
      const order = a[sort] < b[sort] ? -1 : a[sort] > b[sort] ? 1 : 0;
      return order * direction || a.id - b.id;
    });
}
