// Time helpers shared by the build and the browser. Dates and times in content are wall-clock times
// in the zine's time zone (see docs/frontmatter.md#wall-clock-time); these turn them into exact moments.

/** Now, as wall-clock time in a time zone: "YYYY-MM-DDTHH:MM:SS" (sortable, comparable with publishedOn). Used by the build and the browser. */
export function wallNow(timeZone = 'UTC') {
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
      .format(new Date())
      .replace(' ', 'T');
  } catch {
    return new Date().toISOString().slice(0, 19); // unknown time zone: fall back to UTC
  }
}

/** Remove "scheduled" badges whose publish date has arrived since the site was built. */
export function clearDueBadges(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-publishes]').forEach((el) => {
    if ((el.dataset.publishes ?? '') <= wallNow(el.dataset.tz)) el.remove();
  });
}

/** Wall-clock day (YYYY-MM-DD) and time (HH:MM) in `timeZone` → the exact moment, as a Date. */
export function zonedToUtc(day: string, hm: string, timeZone = 'UTC') {
  const [y, mo, d] = day.split('-').map(Number);
  const [h, mi] = hm.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date(t))
        .map((x) => [x.type, x.value]),
    );
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  let t = wall - offsetAt(wall);
  t = wall - offsetAt(t); // second pass settles DST edges
  return new Date(t);
}

/** A short name for a time zone, for labels: "America/Vancouver" → "Vancouver", "UTC" → "UTC". */
export function zoneLabel(timeZone = 'UTC') {
  return timeZone.split('/').pop()!.replace(/_/g, ' ');
}
