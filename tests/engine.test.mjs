import test from "node:test";
import assert from "node:assert/strict";

import {
  BASELINE_ROUTE_NODES,
  BASELINE_ZONES,
  INTERVENTION_CATALOG,
  MATERIAL_STREAMS,
  buildBaselineSiteStreamTons,
  evaluateSiteDiversion,
  exportDiversionReportCsv,
  optimizeBinAllocation,
  optimizeCollectionRoute,
  parseWasteAuditCsv,
} from "../engine.js";

test("BASELINE_ZONES sum to 42.6 tons/month and buildBaselineSiteStreamTons preserves total mass", () => {
  const zoneTotal = BASELINE_ZONES.reduce((sum, z) => sum + z.monthlyTons, 0);
  assert.ok(Math.abs(zoneTotal - 42.6) < 1e-6);

  const siteStreams = buildBaselineSiteStreamTons(BASELINE_ZONES);
  const streamSum = Object.values(siteStreams).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(streamSum - 42.6) < 0.02);
});

test("evaluateSiteDiversion zero-mass guard returns clean zeros without NaN", () => {
  const zeroStreams = Object.fromEntries(
    Object.keys(MATERIAL_STREAMS).map((k) => [k, 0]),
  );
  const res = evaluateSiteDiversion({
    streamTonsPerMonth: zeroStreams,
    contaminationPct: 10,
    moisturePct: 15,
  });
  assert.equal(res.totalInputTons, 0);
  assert.equal(res.diversionRatePct, 0);
  assert.equal(res.netMonthlyEconomicsUsd, 0);
  assert.equal(Number.isNaN(res.diversionRatePct), false);
});

test("evaluateSiteDiversion rejects negative tonnage, NaN, Infinity, and out-of-range percentages", () => {
  assert.throws(
    () =>
      evaluateSiteDiversion({
        streamTonsPerMonth: { aluminum: -1 },
        contaminationPct: 8,
        moisturePct: 10,
      }),
    RangeError,
  );
  assert.throws(
    () =>
      evaluateSiteDiversion({
        streamTonsPerMonth: { aluminum: Number.NaN },
        contaminationPct: 8,
        moisturePct: 10,
      }),
    RangeError,
  );
  assert.throws(
    () =>
      evaluateSiteDiversion({
        streamTonsPerMonth: { aluminum: 2 },
        contaminationPct: 105,
        moisturePct: 10,
      }),
    RangeError,
  );
  assert.throws(
    () =>
      evaluateSiteDiversion({
        streamTonsPerMonth: { aluminum: 2 },
        contaminationPct: 10,
        moisturePct: -3,
      }),
    RangeError,
  );
});

test("evaluateSiteDiversion applies $45/ton reject surcharge only to dry recyclables above 12% and $38/ton composting fee to food_organics", () => {
  const streams = {
    aluminum: 2,
    pet_hdpe: 0,
    corrugated: 0,
    mixed_paper: 0,
    glass: 0,
    food_organics: 5,
    ewaste: 0,
    residual: 3,
  };

  const under = evaluateSiteDiversion({
    streamTonsPerMonth: streams,
    contaminationPct: 12,
    moisturePct: 0,
  });
  assert.equal(under.rejectPenaltyActive, false);
  assert.equal(under.rejectSurchargeUsd, 0);
  // aluminum MRF fee = 2 * 42 = 84; food_organics composting fee = 5 * 38 = 190
  assert.ok(Math.abs(under.mrfCostUsd - 274) < 1e-6);
  assert.equal(under.streams.food_organics.processingCostUsd, 190);
  assert.equal(under.streams.food_organics.rejectSurchargeUsd, 0);

  const over = evaluateSiteDiversion({
    streamTonsPerMonth: streams,
    contaminationPct: 14,
    moisturePct: 0,
  });
  assert.equal(over.rejectPenaltyActive, true);
  // Reject surcharge applies only to aluminum (2 tons * $45 = $90), not food_organics or residual
  assert.ok(Math.abs(over.rejectSurchargeUsd - 90) < 1e-6);
  assert.equal(over.streams.food_organics.rejectSurchargeUsd, 0);
  assert.equal(over.streams.residual.rejectSurchargeUsd, 0);
});

test("optimizeBinAllocation respects budget, per-zone intervention uniqueness, clamping, and null payback on zero/negative gain", () => {
  const zeroBudget = optimizeBinAllocation(BASELINE_ZONES, 0);
  assert.equal(zeroBudget.totalCostUsd, 0);
  assert.equal(zeroBudget.selectedInterventions.length, 0);
  assert.equal(zeroBudget.paybackMonths, null);

  for (const budget of [700, 2500, 6000, 15000]) {
    const plan = optimizeBinAllocation(BASELINE_ZONES, budget);
    assert.ok(plan.totalCostUsd <= budget);
    assert.ok(plan.remainingBudgetUsd >= 0);

    const seen = new Set();
    for (const item of plan.selectedInterventions) {
      const key = `${item.zoneId}:${item.interventionId}`;
      assert.equal(seen.has(key), false);
      seen.add(key);
    }
    assert.ok(plan.after.diversionRatePct <= 98);
    if (plan.paybackMonths !== null) {
      assert.ok(Number.isFinite(plan.paybackMonths));
      assert.ok(plan.paybackMonths > 0);
    }
  }

  // Test clamping and null payback when a tiny residual-heavy zone cannot produce positive net gain
  const residualHeavyZone = [
    {
      id: "tiny_residual",
      name: "Tiny Residual Bay",
      monthlyTons: 0.2,
      baselineContamPct: 2.5,
      baselineCapturePct: 97,
      baselineMoisturePct: 5,
      streamShares: {
        aluminum: 0,
        pet_hdpe: 0,
        corrugated: 0,
        mixed_paper: 0,
        glass: 0.1,
        food_organics: 0,
        ewaste: 0,
        residual: 0.9,
      },
    },
  ];
  const lowGain = optimizeBinAllocation(residualHeavyZone, 5000);
  assert.ok(lowGain.after.diversionRatePct <= 98);
  assert.ok(lowGain.paybackMonths === null || Number.isFinite(lowGain.paybackMonths));
});

test("optimizeCollectionRoute validates inputs, handles empty qualified sets, flags overCapacity nodes, and applies 2-Opt", () => {
  assert.throws(
    () => optimizeCollectionRoute(BASELINE_ROUTE_NODES, 0, 65),
    RangeError,
  );
  assert.throws(
    () => optimizeCollectionRoute(BASELINE_ROUTE_NODES, 1000, 105),
    RangeError,
  );

  const noneQualified = optimizeCollectionRoute(BASELINE_ROUTE_NODES, 1200, 99);
  assert.equal(noneQualified.trips.length, 0);
  assert.equal(noneQualified.optimizedKm, 0);
  assert.ok(noneQualified.staticBaselineKm > 0);

  const normalPlan = optimizeCollectionRoute(BASELINE_ROUTE_NODES, 1200, 65);
  assert.ok(normalPlan.trips.length >= 1);
  assert.ok(normalPlan.optimizedKm < normalPlan.staticBaselineKm);
  for (const trip of normalPlan.trips) {
    assert.equal(trip.overCapacity, false);
    assert.ok(trip.loadKg <= 1200);
  }

  // Lower truck capacity below single-node load (420 kg) -> dedicated overCapacity trip
  const tightPlan = optimizeCollectionRoute(BASELINE_ROUTE_NODES, 350, 65);
  const flaggedTrips = tightPlan.trips.filter((t) => t.overCapacity);
  assert.ok(flaggedTrips.length >= 2);
  for (const t of flaggedTrips) {
    assert.equal(t.stops.length, 1);
    assert.ok(t.loadKg > 350);
  }
});

test("parseWasteAuditCsv handles RFC-4180 quotes and exportDiversionReportCsv emits UTF-8 BOM", () => {
  const csv = [
    'stream,tons_per_month,contamination_pct,moisture_pct,notes',
    'aluminum,1.5,9.5,14,"Dock A, ""Clean"" cans"',
    '"Corrugated cardboard (OCC)",12.0,9.5,14,"Baled, dry"',
    'food_organics,8.5,9.5,14,"Cafeteria"',
    'residual,4.0,9.5,14,"Landfill"',
  ].join("\r\n");

  const parsed = parseWasteAuditCsv(csv);
  assert.equal(parsed.rowsParsed, 4);
  assert.equal(parsed.streamTonsPerMonth.aluminum, 1.5);
  assert.equal(parsed.streamTonsPerMonth.corrugated, 12.0);
  assert.equal(parsed.streamTonsPerMonth.food_organics, 8.5);
  assert.equal(parsed.contaminationPct, 9.5);
  assert.equal(parsed.moisturePct, 14);

  const report = evaluateSiteDiversion({
    streamTonsPerMonth: parsed.streamTonsPerMonth,
    contaminationPct: parsed.contaminationPct,
    moisturePct: parsed.moisturePct,
  });
  const exported = exportDiversionReportCsv(report);
  assert.equal(exported.startsWith("\uFEFF"), true);
  assert.ok(exported.includes("aluminum,Aluminum cans,1.500"));
  assert.ok(exported.includes("TOTAL,"));

  assert.throws(
    () => parseWasteAuditCsv("stream,tons_per_month\naluminum,-2"),
    RangeError,
  );
  assert.throws(
    () => parseWasteAuditCsv("stream,tons_per_month\nunknown_item,2"),
    RangeError,
  );
});

test("INTERVENTION_CATALOG matches expected specifications", () => {
  assert.equal(INTERVENTION_CATALOG.liquid_station.costUsd, 680);
  assert.equal(INTERVENTION_CATALOG.organics_dehydrator.costUsd, 1150);
  assert.equal(INTERVENTION_CATALOG.occ_baler.costUsd, 2400);
  assert.equal(INTERVENTION_CATALOG.fill_sensor.costUsd, 320);
});
