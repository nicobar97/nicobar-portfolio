import assert from "node:assert/strict";
import { respond, monthlyCounts } from "../api/github.ts";
const request = new Request("https://nicobar.dev/api/github");
const result = await respond(request);
assert.equal(result.status, 200);
assert.match(result.headers.get("cache-control"), /s-maxage=3600/);
const { days, personal, work, languages } = await result.json();
assert(
  days.length >= 365 &&
    days.every((day) => day.Combined === day.Personal + day.Professional),
);
assert.deepEqual(monthlyCounts(`
  <div class="contribution-activity-listing">
  <summary><span>Created 1,020 commits in 4 repositories</span></summary>
  <summary>Reviewed 1 pull request</summary>
  <summary>Opened 2 issues</summary>
  <summary>Opened 3 pull requests</summary>
  <summary>Started 5 discussions</summary></div>`), [1, 2, 3, 1020]);
assert.throws(() => monthlyCounts("<html>Unavailable</html>"));
assert.equal(personal?.length, 4);
assert.ok(personal.some(Boolean));
console.log("Public contribution types", personal);
assert.equal(work.length, 4);
assert(languages.length > 0);
assert.equal(
  (await respond(new Request(request, { method: "POST" }))).status,
  405,
);
assert.equal(
  (await respond(new Request(request.url + "?unexpected"))).status,
  400,
);
const original = globalThis.fetch;
try {
  globalThis.fetch = async () => {
    throw Error("offline");
  };
  const offline = await respond(request);
  assert.equal(offline.status, 503);
  assert.equal(offline.headers.get("cache-control"), "no-store");
} finally {
  globalThis.fetch = original;
}
console.log("GitHub public data, cache headers and outage checks passed");

// A January request must still fetch December's public breakdown.
const dates = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2027, 0, 1) - (364 - i) * 86400000).toISOString().slice(0, 10),
);
const months = [];
try {
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.hostname === "api.github.com") return Response.json([]);
    if (url.pathname === "/nicobar97") {
      const month = url.searchParams.get("from").slice(0, 7);
      months.push(month);
      const n = month === "2026-12" ? 14 : 3;
      return new Response(`<div class="contribution-activity-listing">
        <summary>Created ${n} commits in 1 repository</summary></div>`);
    }
    const personal = url.pathname.includes("/nicobar97/");
    return new Response(dates.map((date, i) => {
      const count = personal ? [14, 3][i - 363] ?? 0 : 0;
      const id = "contribution-day-component-" + i;
      return `<td data-date="${date}" id="${id}"></td>
        <tool-tip for="${id}">${count} contributions on ${date}</tool-tip>`;
    }).join(""));
  };
  const january = await (await respond(request)).json();
  assert.deepEqual(months.sort(), ["2026-12", "2027-01"]);
  assert.deepEqual(january.personal, [0, 0, 0, 17]);
  assert.equal(january.days.at(-2).Personal, 14);
} finally {
  globalThis.fetch = original;
}
