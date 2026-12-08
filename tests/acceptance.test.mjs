import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  BASELINE_ROUTE_NODES,
  BASELINE_ZONES,
  evaluateSiteDiversion,
  exportDiversionReportCsv,
  optimizeBinAllocation,
  optimizeCollectionRoute,
  parseWasteAuditCsv,
} from "../engine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SORTGRID_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(SORTGRID_ROOT, "..");

test("End-to-end SortGrid pipeline: parseWasteAuditCsv -> evaluateSiteDiversion -> optimizeBinAllocation -> optimizeCollectionRoute -> exportDiversionReportCsv", () => {
  const auditCsv = [
    "stream,tons_per_month,contamination_pct,moisture_pct",
    "aluminum,2.1,10.5,14",
    "pet_hdpe,4.8,10.5,14",
    "corrugated,11.2,10.5,14",
    "mixed_paper,5.6,10.5,14",
    "glass,3.3,10.5,14",
    "food_organics,9.5,10.5,14",
    "ewaste,0.7,10.5,14",
    "residual,5.4,10.5,14",
  ].join("\n");

  const parsed = parseWasteAuditCsv(auditCsv);
  assert.equal(parsed.rowsParsed, 8);
  assert.equal(parsed.contaminationPct, 10.5);
  assert.equal(parsed.moisturePct, 14);

  const siteReport = evaluateSiteDiversion({
    streamTonsPerMonth: parsed.streamTonsPerMonth,
    contaminationPct: parsed.contaminationPct,
    moisturePct: parsed.moisturePct,
  });
  assert.ok(Math.abs(siteReport.totalInputTons - 42.6) < 1e-6);
  assert.ok(siteReport.diversionRatePct > 60 && siteReport.diversionRatePct < 90);
  assert.ok(siteReport.avoidedMtCO2ePerYear > 500);
  assert.ok(Number.isFinite(siteReport.netMonthlyEconomicsUsd));

  const allocation = optimizeBinAllocation(BASELINE_ZONES, 4500);
  assert.ok(allocation.totalCostUsd > 0 && allocation.totalCostUsd <= 4500);
  assert.ok(allocation.deltaDiversionPct > 0);
  assert.ok(allocation.deltaMtCO2eYear > 0);
  assert.ok(allocation.selectedInterventions.length >= 2);

  const route = optimizeCollectionRoute(BASELINE_ROUTE_NODES, 1200, 65);
  assert.ok(route.qualifiedCount >= 6);
  assert.ok(route.trips.length >= 2);
  assert.ok(route.optimizedKm < route.staticBaselineKm);
  assert.ok(route.distanceSavedPct > 0);
  assert.ok(route.collectionCo2eSavedKg > 0);
  for (const trip of route.trips) {
    assert.equal(trip.overCapacity, false);
    assert.ok(trip.loadKg <= 1200);
  }

  const exportedCsv = exportDiversionReportCsv(siteReport);
  assert.equal(exportedCsv.startsWith("\uFEFF"), true);
  const lines = exportedCsv.trim().split(/\r?\n/);
  // Header + 8 material streams + TOTAL row
  assert.equal(lines.length, 10);
  assert.ok(lines[0].startsWith("stream_id,stream_name,"));
  assert.ok(lines[lines.length - 1].startsWith("TOTAL,"));
  assert.ok(exportedCsv.includes(siteReport.totalInputTons.toFixed(3)));
  assert.ok(exportedCsv.includes(siteReport.diversionRatePct.toFixed(2)));
});

test("Bang_Nop_Ho_So_USD.html relative links all exist on disk", () => {
  const hubPath = path.join(WORKSPACE_ROOT, "Bang_Nop_Ho_So_USD.html");
  assert.equal(fs.existsSync(hubPath), true, "Bang_Nop_Ho_So_USD.html must exist");

  const html = fs.readFileSync(hubPath, "utf-8");
  const relMatches = [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)];
  assert.ok(relMatches.length >= 10, `Expected >= 10 relative links, found ${relMatches.length}`);

  for (const match of relMatches) {
    const relTarget = match[1];
    const absTarget = path.resolve(WORKSPACE_ROOT, relTarget);
    assert.equal(
      fs.existsSync(absTarget),
      true,
      `Missing target referenced in Bang_Nop_Ho_So_USD.html: ${relTarget} -> ${absTarget}`,
    );
  }
});

test("Zero closed portals appear in Bang_Nop_Ho_So_USD.html or 02_Bo_Pitch_Viet_Bai_Ky_Thuat_USD.md", () => {
  const hubPath = path.join(WORKSPACE_ROOT, "Bang_Nop_Ho_So_USD.html");
  const pitchesPath = path.join(WORKSPACE_ROOT, "02_Bo_Pitch_Viet_Bai_Ky_Thuat_USD.md");
  assert.equal(fs.existsSync(hubPath), true);
  assert.equal(fs.existsSync(pitchesPath), true);

  const hubLower = fs.readFileSync(hubPath, "utf-8").toLowerCase();
  const pitchesText = fs.readFileSync(pitchesPath, "utf-8");
  const pitchesLower = pitchesText.toLowerCase();

  // In Bang_Nop_Ho_So_USD.html, zero occurrences of any closed portal identifier or URL
  for (const closed of [
    "digitalocean.com/community/write-for-donations",
    "logrocket",
    "honeybadger",
    "draft.dev",
  ]) {
    assert.equal(
      hubLower.includes(closed),
      false,
      `Closed portal token '${closed}' must not appear in Bang_Nop_Ho_So_USD.html`,
    );
  }

  // In 02_Bo_Pitch_Viet_Bai_Ky_Thuat_USD.md, zero closed portal URLs, table entries, or pitch sections
  for (const closedUrl of [
    "digitalocean.com/community/write-for-donations",
    "logrocket.com",
    "blog.logrocket.com",
    "honeybadger.io",
    "draft.dev",
  ]) {
    assert.equal(
      pitchesLower.includes(closedUrl),
      false,
      `Closed portal URL '${closedUrl}' must not appear in 02_Bo_Pitch_Viet_Bai_Ky_Thuat_USD.md`,
    );
  }

  // Only the 3 verified active programs should appear as headings or table rows
  assert.equal(pitchesLower.includes("https://www.civo.com/write-for-us"), true);
  assert.equal(pitchesLower.includes("https://testdriven.io/authors/"), true);
  assert.equal(pitchesLower.includes("https://signoz.io/technical-writer-program/"), true);

  const pitchHeadings = pitchesText
    .split(/\r?\n/)
    .filter((line) => /^##\s+/.test(line))
    .join("\n")
    .toLowerCase();
  for (const closedName of ["digitalocean", "logrocket", "honeybadger", "draft.dev"]) {
    assert.equal(
      pitchHeadings.includes(closedName),
      false,
      `Closed portal '${closedName}' must not appear in pitch headings`,
    );
  }
});
