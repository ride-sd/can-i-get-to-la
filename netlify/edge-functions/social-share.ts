import type { Context } from "https://edge.netlify.com";
import spreadsheet from "../../src/data/spreadsheet.json" with { type: "json" };

// Mirrors `isRunning` in src/lib/utils.ts
const RUNNING_THRESHOLD = 8;

type Entry = { date: string; availability: number };

// Entries mark changes in availability; the latest entry on or before today applies.
function isRunningOn(today: string): boolean {
  const latest = (spreadsheet as Entry[])
    .filter((e) => e.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .pop();
  return latest ? latest.availability >= RUNNING_THRESHOLD : false;
}

export default async function handler(_req: Request, context: Context) {
  // en-CA formats as YYYY-MM-DD; the line runs through Southern California.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
  }).format(new Date());

  const image = isRunningOn(today) ? "social_share_yes.png" : "social_share_nope.png";
  const response = await context.rewrite(`/${image}`);
  response.headers.set("cache-control", "public, max-age=0, must-revalidate");
  return response;
}

export const config = { path: "/social_share.png" };
