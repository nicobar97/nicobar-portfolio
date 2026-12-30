import assert from "node:assert/strict";
import { respond } from "../api/github.ts";
const request = new Request("https://nicobar.dev/api/github");
const result = await respond(request);
assert.equal(result.status, 200);
assert.match(result.headers.get("cache-control"), /s-maxage=21600/);
const { days, personal, work, languages } = await result.json();
assert(
  days.length >= 365 &&
    days.every((day) => day.Combined === day.Personal + day.Professional),
);
assert.equal(personal, null);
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
