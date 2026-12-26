const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("app.js", "utf8");
const start = source.indexOf("function normalizeWorkerCapResponse(");
const end = source.indexOf("async function loadOfficialAlerts(", start);
assert.notEqual(start, -1, "Missing Worker CAP adapter");
assert.notEqual(end, -1, "Missing adapter boundary");
const sandbox = {};
vm.runInNewContext(source.slice(start, end) + "\nglobalThis.normalize = normalizeWorkerCapResponse;", sandbox);
const normalize = sandbox.normalize;

const ring = [[-64.2,-31.4],[-64.1,-31.4],[-64.1,-31.5],[-64.2,-31.5],[-64.2,-31.4]];
const now = Date.parse("2026-12-15T12:00:00.000Z");
const fixture = {
  testedAt: new Date(now).toISOString(),
  cap: {
    completedAt: new Date(now).toISOString(),
    coverageComplete: true,
    dataStatus: "ok",
    feedItemsFound: 3,
    downloadedDocuments: 3,
    alerts: [{
      identifier: "smn-test-1",
      status: "Actual",
      msgType: "Alert",
      scope: "Public",
      effective: new Date(now - 60000).toISOString(),
      expires: new Date(now + 3600000).toISOString(),
      areas: [{ description: "Córdoba", geometry: { type: "MultiPolygon", coordinates: [[ring]] } }]
    }]
  }
};

test("adapts Worker KV CAP geometry and lifecycle fields to app alert schema", () => {
  const result = normalize(fixture, now);
  assert.equal(result.complete, true);
  assert.equal(result.discovered, 3);
  assert.equal(result.downloaded, 3);
  assert.equal(result.stale, false);
  assert.equal(result.alerts[0].messageType, "alert");
  assert.equal(result.alerts[0].state, "active");
  assert.equal(result.alerts[0].areas[0].polygons.length, 1);
  assert.deepEqual(Array.from(result.alerts[0].areas[0].polygons[0][0]), ring[0]);
});

test("scheduled CAP alert remains scheduled and incomplete catalog is not reported complete", () => {
  const scheduled = structuredClone(fixture);
  scheduled.cap.alerts[0].effective = new Date(now + 60000).toISOString();
  scheduled.cap.coverageComplete = false;
  scheduled.cap.dataStatus = "partial";
  const result = normalize(scheduled, now);
  assert.equal(result.alerts[0].state, "scheduled");
  assert.equal(result.complete, false);
});

test("missing or stale snapshot is never treated as fresh", () => {
  const stale = structuredClone(fixture);
  stale.cap.completedAt = new Date(now - 91 * 60000).toISOString();
  assert.equal(normalize(stale, now).stale, true);
  assert.throws(() => normalize({ cap: { alerts: null } }, now), /catálogo CAP válido/);
});
