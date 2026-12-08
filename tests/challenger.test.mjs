import test from "node:test";
import assert from "node:assert/strict";

import {
  BASELINE_ROUTE_NODES,
  BASELINE_ZONES,
  MATERIAL_STREAMS,
  evaluateSiteDiversion,
  exportDiversionReportCsv,
  optimizeBinAllocation,
  optimizeCollectionRoute,
  parseCsvRows,
  parseWasteAuditCsv,
} from "../engine.js";

test("boundary: 0 budget, 0 tonnage, 100% contamination, and 100% moisture remain finite and bounded", () => {
  const zeroOpt = optimizeBinAllocation(BASELINE_ZONES, 0);
  assert.equal(zeroOpt.totalCostUsd, 0);
  assert.equal(zeroOpt.remainingBudgetUsd, 0);
  assert.equal(zeroOpt.deltaDiversionPct, 0);
  assert.equal(zeroOpt.paybackMonths, null);

  const zeroStreams = Object.fromEntries(
    Object.keys(MATERIAL_STREAMS).map((k) => [k, 0]),
  );
  const zeroSite = evaluateSiteDiversion({
    streamTonsPerMonth: zeroStreams,
    contaminationPct: 100,
    moisturePct: 100,
  });
  assert.equal(zeroSite.totalInputTons, 0);
  assert.equal(zeroSite.diversionRatePct, 0);
  assert.equal(zeroSite.avoidedMtCO2ePerYear, 0);
  assert.equal(zeroSite.netMonthlyEconomicsUsd, 0);
  assert.equal(Number.isFinite(zeroSite.netMonthlyEconomicsUsd), true);

  const extremeStreams = {
    aluminum: 5,
    pet_hdpe: 5,
    corrugated: 10,
    mixed_paper: 5,
    glass: 5,
    food_organics: 10,
    ewaste: 2,
    residual: 8,
  };
  const maxed = evaluateSiteDiversion({
    streamTonsPerMonth: extremeStreams,
    contaminationPct: 100,
    moisturePct: 100,
  });
  assert.equal(maxed.rejectPenaltyActive, true);
  assert.equal(maxed.baleRejectionRisk, "High");
  assert.ok(maxed.diversionRatePct >= 0 && maxed.diversionRatePct <= 100);
  assert.ok(
    Math.abs(
      maxed.totalRecoverableTons + maxed.totalResidualTons - maxed.totalInputTons,
    ) < 1e-9,
  );
  for (const stream of Object.values(maxed.streams)) {
    assert.ok(Number.isFinite(stream.recoverableTons));
    assert.ok(stream.recoverableTons >= 0);
    assert.ok(stream.residualTons >= 0);
  }
});

test("rejection: negative, NaN, Infinity, and out-of-range inputs throw RangeError", () => {
  const validStreams = { aluminum: 2 };
  for (const bad of [-0.01, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.throws(
      () =>
        evaluateSiteDiversion({
          streamTonsPerMonth: { aluminum: bad },
          contaminationPct: 10,
          moisturePct: 10,
        }),
      RangeError,
    );
    assert.throws(
      () =>
        evaluateSiteDiversion({
          streamTonsPerMonth: validStreams,
          contaminationPct: bad,
          moisturePct: 10,
        }),
      RangeError,
    );
    assert.throws(
      () =>
        evaluateSiteDiversion({
          streamTonsPerMonth: validStreams,
          contaminationPct: 10,
          moisturePct: bad,
        }),
      RangeError,
    );
    assert.throws(() => optimizeBinAllocation(BASELINE_ZONES, bad), RangeError);
  }

  for (const badPct of [-1, 100.1, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(
      () => optimizeCollectionRoute(BASELINE_ROUTE_NODES, 1000, badPct),
      RangeError,
    );
  }
  for (const badCap of [0, -100, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(
      () => optimizeCollectionRoute(BASELINE_ROUTE_NODES, badCap, 65),
      RangeError,
    );
  }
});

test("saturation clamping and budget monotonicity across multi-intervention allocation", () => {
  const nearLimitZone = [
    {
      id: "near_limit",
      name: "Near Saturation Zone",
      monthlyTons: 20,
      baselineContamPct: 4.0,
      baselineCapturePct: 86.0,
      baselineMoisturePct: 6.0,
      streamShares: {
        aluminum: 0.15,
        pet_hdpe: 0.15,
        corrugated: 0.30,
        mixed_paper: 0.10,
        glass: 0.05,
        food_organics: 0.20,
        ewaste: 0.05,
        residual: 0.0,
      },
    },
  ];
  const saturated = optimizeBinAllocation(nearLimitZone, 50000);
  assert.ok(saturated.totalCostUsd <= 50000);
  assert.ok(saturated.after.diversionRatePct <= 98);
  assert.ok(saturated.zoneDetails[0].afterDiversionPct <= 98);

  let prevCo2 = -Infinity;
  for (const budget of [0, 320, 680, 1500, 4500, 15000, 30000]) {
    const plan = optimizeBinAllocation(BASELINE_ZONES, budget);
    assert.ok(plan.totalCostUsd <= budget);
    assert.ok(plan.remainingBudgetUsd >= 0);
    assert.ok(plan.deltaMtCO2eYear >= prevCo2 - 1e-9);
    prevCo2 = plan.deltaMtCO2eYear;
  }
});

test("route planner: single-node over-capacity handling and 200-node latency/memory check", () => {
  const heavyNodes = [
    { id: "H-1", name: "Heavy Dock", x: 2.0, y: 1.5, fillPct: 90, currentLoadKg: 850 },
    { id: "L-1", name: "Light Bin 1", x: 1.0, y: 0.5, fillPct: 80, currentLoadKg: 120 },
    { id: "L-2", name: "Light Bin 2", x: 1.2, y: 0.7, fillPct: 85, currentLoadKg: 130 },
  ];
  const plan = optimizeCollectionRoute(heavyNodes, 300, 65);
  const overTrips = plan.trips.filter((t) => t.overCapacity);
  const stdTrips = plan.trips.filter((t) => !t.overCapacity);
  assert.equal(overTrips.length, 1);
  assert.equal(overTrips[0].stops[0].id, "H-1");
  assert.equal(overTrips[0].loadKg, 850);
  assert.equal(stdTrips.length, 1);
  assert.equal(stdTrips[0].loadKg, 250);

  // 200-node stress test (single-trip worst case for 2-Opt + multi-trip)
  const nodes200 = Array.from({ length: 200 }, (_, i) => ({
    id: `N-${i + 1}`,
    name: `Bin ${i + 1}`,
    x: ((i * 37) % 100) / 10,
    y: ((i * 53) % 100) / 10,
    fillPct: 80,
    currentLoadKg: 100,
  }));

  const tStart = performance.now();
  const stressMulti = optimizeCollectionRoute(nodes200, 1000, 65);
  const stressSingle = optimizeCollectionRoute(nodes200, 100000, 65);
  const elapsedMs = performance.now() - tStart;

  assert.equal(stressMulti.qualifiedCount, 200);
  assert.equal(stressMulti.trips.length, 20);
  assert.equal(stressSingle.trips.length, 1);
  assert.ok(stressSingle.optimizedKm < stressSingle.staticBaselineKm);
  assert.ok(elapsedMs < 3000, `200-node route planning took ${elapsedMs.toFixed(1)} ms`);
});

test("CSV RFC-4180 quoted-comma parsing and export structure", () => {
  const trickyCsv = [
    "\uFEFFstream,tons_per_month,contamination_pct,moisture_pct,notes",
    '"aluminum",3.25,11.0,16,"Line A, ""East""\nDock"',
    '"Rigid plastics (#1-#2)",4.5,11.0,16,"=CMD_FORMULA_TEXT, safe note"',
  ].join("\r\n");

  const parsed = parseWasteAuditCsv(trickyCsv);
  assert.equal(parsed.rowsParsed, 2);
  assert.equal(parsed.streamTonsPerMonth.aluminum, 3.25);
  assert.equal(parsed.streamTonsPerMonth.pet_hdpe, 4.5);
  assert.equal(parsed.contaminationPct, 11.0);
  assert.equal(parsed.moisturePct, 16);

  const report = evaluateSiteDiversion({
    streamTonsPerMonth: parsed.streamTonsPerMonth,
    contaminationPct: parsed.contaminationPct,
    moisturePct: parsed.moisturePct,
  });
  const exported = exportDiversionReportCsv(report);
  assert.equal(exported.startsWith("\uFEFF"), true);
  const exportedRows = parseCsvRows(exported);
  // Header + 8 streams + TOTAL row = 10 rows
  assert.equal(exportedRows.length, 10);
  assert.equal(exportedRows[0][0], "stream_id");
  assert.equal(exportedRows[9][0], "TOTAL");

  assert.throws(
    () => parseWasteAuditCsv('stream,tons_per_month\n"aluminum,1.0'),
    RangeError,
  );
});
