import { app } from "electron";
import fs from "fs";
import path from "path";

/**
 * How often each link has actually done its job: Links queued tracks for
 * it, either by chaining forward or by filling in a missing predecessor.
 * Kept on this device only, like everything else, and separate from
 * notification history so clearing notifications never resets it.
 */
export interface LinkStats {
  firedCount: number;
  lastFiredAt: number | null;
}

const STORE_PATH = () => path.join(app.getPath("userData"), "link-stats.json");

function readAll(): Record<string, LinkStats> {
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH(), "utf-8"));
  } catch {
    return {};
  }
}

function writeAll(stats: Record<string, LinkStats>) {
  fs.writeFileSync(STORE_PATH(), JSON.stringify(stats, null, 2), "utf-8");
}

export function getLinkStats(linkId: string): LinkStats {
  return readAll()[linkId] ?? { firedCount: 0, lastFiredAt: null };
}

export function recordLinkFired(linkId: string) {
  const all = readAll();
  const current = all[linkId] ?? { firedCount: 0, lastFiredAt: null };
  all[linkId] = { firedCount: current.firedCount + 1, lastFiredAt: Date.now() };
  writeAll(all);
}

export function clearLinkStats(linkId: string) {
  const all = readAll();
  delete all[linkId];
  writeAll(all);
}
