/**
 * "View in dashboard" links from the report email land on
 * /profile?report=<id>#reports_section. A signed-out visitor is sent to login
 * first; we remember that exact URL here and return to it once they are
 * authenticated (see useReportLoginRedirect). Mirrors saveLoginIntent.
 */
const KEY = "report_login_intent";
/** A login abandoned for longer than this no longer redirects. */
const MAX_AGE_MS = 60 * 60 * 1000;

interface ReportLoginIntent {
  url: string;
  at: number;
}

/** Only same-site /profile paths are ever stored or followed. */
function isProfileUrl(url: string): boolean {
  return /^\/profile(?:[?#]|$)/.test(url);
}

export function writeReportLoginIntent(url: string): void {
  if (!isProfileUrl(url)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ url, at: Date.now() } satisfies ReportLoginIntent));
  } catch {
    // localStorage unavailable — user lands on home after login instead.
  }
}

/** Returns the pending return URL once (and clears it), or null. */
export function consumeReportLoginIntent(): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    localStorage.removeItem(KEY);
    const parsed = JSON.parse(raw) as Partial<ReportLoginIntent>;
    if (typeof parsed.url !== "string" || !isProfileUrl(parsed.url)) return null;
    if (typeof parsed.at !== "number" || Date.now() - parsed.at > MAX_AGE_MS) return null;
    return parsed.url;
  } catch {
    return null;
  }
}

/** ?report=<id> from the current URL, if it looks like a report reference id. */
export function reportIdFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  const id = new URLSearchParams(window.location.search).get("report");
  return id && /^[A-Za-z0-9]{1,64}$/.test(id) ? id : null;
}
