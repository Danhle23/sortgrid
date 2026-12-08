/**
 * SortGrid Diversion, Capital Allocation & Route Optimization Engine
 * Pure ES module with zero external dependencies and deterministic outputs.
 */

export const MATERIAL_STREAMS = Object.freeze({
  aluminum: Object.freeze({
    id: "aluminum",
    name: "Aluminum cans",
    warmFactorMtPerTon: 9.11,
    mrfValueUsdPerTon: 1480,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.15,
  }),
  pet_hdpe: Object.freeze({
    id: "pet_hdpe",
    name: "Rigid plastics (#1-#2)",
    warmFactorMtPerTon: 1.03,
    mrfValueUsdPerTon: 410,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.35,
  }),
  corrugated: Object.freeze({
    id: "corrugated",
    name: "Corrugated cardboard (OCC)",
    warmFactorMtPerTon: 3.14,
    mrfValueUsdPerTon: 115,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.72,
  }),
  mixed_paper: Object.freeze({
    id: "mixed_paper",
    name: "Mixed paper",
    warmFactorMtPerTon: 3.55,
    mrfValueUsdPerTon: 65,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.85,
  }),
  glass: Object.freeze({
    id: "glass",
    name: "Container glass",
    warmFactorMtPerTon: 0.28,
    mrfValueUsdPerTon: 22,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.08,
  }),
  food_organics: Object.freeze({
    id: "food_organics",
    name: "Source-separated organics",
    warmFactorMtPerTon: 0.52,
    mrfValueUsdPerTon: 0,
    tippingSavedUsdPerTon: 68,
    compostingFeeUsdPerTon: 38,
    moisturePenaltyCoef: 0.0,
  }),
  ewaste: Object.freeze({
    id: "ewaste",
    name: "Small electronics & batteries",
    warmFactorMtPerTon: 2.45,
    mrfValueUsdPerTon: 620,
    tippingSavedUsdPerTon: 68,
    moisturePenaltyCoef: 0.10,
  }),
  residual: Object.freeze({
    id: "residual",
    name: "Non-recoverable residual",
    warmFactorMtPerTon: 0.0,
    mrfValueUsdPerTon: 0,
    tippingSavedUsdPerTon: 0,
    moisturePenaltyCoef: 0.0,
  }),
});

export const INTERVENTION_CATALOG = Object.freeze({
  liquid_station: Object.freeze({
    id: "liquid_station",
    name: "Three-stream station + liquid pour-out basin",
    costUsd: 680,
    contamDeltaPp: -9.5,
    captureDeltaPp: 14,
    moistureDeltaPct: -8,
  }),
  organics_dehydrator: Object.freeze({
    id: "organics_dehydrator",
    name: "Source-separated organics caddy & pre-drain",
    costUsd: 1150,
    contamDeltaPp: -6.0,
    captureDeltaPp: 22,
    organicsOnlyBoost: true,
  }),
  occ_baler: Object.freeze({
    id: "occ_baler",
    name: "Compact cardboard baler",
    costUsd: 2400,
    contamDeltaPp: 0,
    captureDeltaPp: 28,
    eliminatesOccMoistureDowngrade: true,
  }),
  fill_sensor: Object.freeze({
    id: "fill_sensor",
    name: "Ultrasonic bin fill telemetry node",
    costUsd: 320,
    contamDeltaPp: -1.5,
    captureDeltaPp: 4,
    monthlyRoutingSavingsUsd: 42,
  }),
});

export const BASELINE_ZONES = Object.freeze([
  Object.freeze({
    id: "north_dining",
    name: "North Commons & Dining",
    monthlyTons: 12.4,
    baselineContamPct: 16.5,
    baselineCapturePct: 58,
    baselineMoisturePct: 24,
    streamShares: Object.freeze({
      aluminum: 0.03,
      pet_hdpe: 0.09,
      corrugated: 0.22,
      mixed_paper: 0.08,
      glass: 0.07,
      food_organics: 0.39,
      ewaste: 0.01,
      residual: 0.11,
    }),
  }),
  Object.freeze({
    id: "engineering_quad",
    name: "Engineering & Lab Complex",
    monthlyTons: 8.6,
    baselineContamPct: 11.2,
    baselineCapturePct: 64,
    baselineMoisturePct: 12,
    streamShares: Object.freeze({
      aluminum: 0.04,
      pet_hdpe: 0.11,
      corrugated: 0.31,
      mixed_paper: 0.24,
      glass: 0.05,
      food_organics: 0.09,
      ewaste: 0.04,
      residual: 0.12,
    }),
  }),
  Object.freeze({
    id: "student_union",
    name: "Student Union & Retail Plaza",
    monthlyTons: 9.8,
    baselineContamPct: 18.8,
    baselineCapturePct: 52,
    baselineMoisturePct: 26,
    streamShares: Object.freeze({
      aluminum: 0.05,
      pet_hdpe: 0.14,
      corrugated: 0.26,
      mixed_paper: 0.14,
      glass: 0.09,
      food_organics: 0.20,
      ewaste: 0.01,
      residual: 0.11,
    }),
  }),
  Object.freeze({
    id: "residence_east",
    name: "East Residence Halls",
    monthlyTons: 7.2,
    baselineContamPct: 14.4,
    baselineCapturePct: 55,
    baselineMoisturePct: 18,
    streamShares: Object.freeze({
      aluminum: 0.04,
      pet_hdpe: 0.12,
      corrugated: 0.28,
      mixed_paper: 0.15,
      glass: 0.12,
      food_organics: 0.16,
      ewaste: 0.02,
      residual: 0.11,
    }),
  }),
  Object.freeze({
    id: "athletics_hub",
    name: "Athletics & Concourse",
    monthlyTons: 4.6,
    baselineContamPct: 21.0,
    baselineCapturePct: 48,
    baselineMoisturePct: 28,
    streamShares: Object.freeze({
      aluminum: 0.09,
      pet_hdpe: 0.19,
      corrugated: 0.24,
      mixed_paper: 0.10,
      glass: 0.11,
      food_organics: 0.14,
      ewaste: 0.01,
      residual: 0.12,
    }),
  }),
]);

export const BASELINE_ROUTE_NODES = Object.freeze([
  Object.freeze({ id: "N-01", name: "North Dining Dock", zoneId: "north_dining", x: 1.4, y: 2.8, fillPct: 88, currentLoadKg: 420 }),
  Object.freeze({ id: "N-02", name: "North Kitchen Organics", zoneId: "north_dining", x: 1.9, y: 3.1, fillPct: 92, currentLoadKg: 380 }),
  Object.freeze({ id: "N-03", name: "Engineering Loading Bay", zoneId: "engineering_quad", x: 3.6, y: 2.2, fillPct: 79, currentLoadKg: 340 }),
  Object.freeze({ id: "N-04", name: "Materials Annex Bin", zoneId: "engineering_quad", x: 4.2, y: 1.7, fillPct: 44, currentLoadKg: 150 }),
  Object.freeze({ id: "N-05", name: "Student Union East", zoneId: "student_union", x: 2.7, y: 0.9, fillPct: 84, currentLoadKg: 360 }),
  Object.freeze({ id: "N-06", name: "Retail Courtyard Press", zoneId: "student_union", x: 2.3, y: 0.4, fillPct: 71, currentLoadKg: 290 }),
  Object.freeze({ id: "N-07", name: "East Dorm Courtyard", zoneId: "residence_east", x: 5.1, y: 3.3, fillPct: 67, currentLoadKg: 260 }),
  Object.freeze({ id: "N-08", name: "East Dorm Tower B", zoneId: "residence_east", x: 5.6, y: 2.6, fillPct: 38, currentLoadKg: 135 }),
  Object.freeze({ id: "N-09", name: "Stadium North Gate", zoneId: "athletics_hub", x: 4.8, y: 0.6, fillPct: 76, currentLoadKg: 310 }),
  Object.freeze({ id: "N-10", name: "Track Concourse Kiosk", zoneId: "athletics_hub", x: 3.9, y: 0.3, fillPct: 51, currentLoadKg: 180 }),
]);

const REJECT_SURCHARGE_USD_PER_TON = 45;
const ROAD_TORTUOSITY_FACTOR = 1.28;
const TRUCK_DIESEL_LITERS_PER_KM = 0.42;
const DIESEL_CO2E_KG_PER_LITER = 2.68;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function assertFiniteNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number`);
  }
}

function assertRange(value, min, max, label) {
  assertFiniteNumber(value, label);
  if (value < min || value > max) {
    throw new RangeError(`${label} must be between ${min} and ${max}`);
  }
}

export function buildBaselineSiteStreamTons(zones = BASELINE_ZONES) {
  const totals = {};
  for (const key of Object.keys(MATERIAL_STREAMS)) {
    totals[key] = 0;
  }
  for (const zone of zones) {
    for (const key of Object.keys(MATERIAL_STREAMS)) {
      const share = Number(zone.streamShares?.[key] ?? 0);
      totals[key] += zone.monthlyTons * share;
    }
  }
  for (const key of Object.keys(totals)) {
    totals[key] = Number(totals[key].toFixed(3));
  }
  return totals;
}

export function evaluateSiteDiversion(input) {
  if (!input || typeof input !== "object") {
    throw new RangeError("evaluateSiteDiversion expects an options object");
  }
  const {
    streamTonsPerMonth,
    contaminationPct,
    moisturePct,
    mrfProcessingFeePerTon = 42,
    contaminationPenaltyThresholdPct = 12,
    occMoistureExempt = false,
  } = input;

  if (!streamTonsPerMonth || typeof streamTonsPerMonth !== "object") {
    throw new RangeError("streamTonsPerMonth must be an object");
  }

  assertRange(contaminationPct, 0, 100, "contaminationPct");
  assertRange(moisturePct, 0, 100, "moisturePct");
  assertFiniteNumber(mrfProcessingFeePerTon, "mrfProcessingFeePerTon");
  if (mrfProcessingFeePerTon < 0) {
    throw new RangeError("mrfProcessingFeePerTon must be non-negative");
  }
  assertRange(
    contaminationPenaltyThresholdPct,
    0,
    100,
    "contaminationPenaltyThresholdPct",
  );

  for (const [k, rawVal] of Object.entries(streamTonsPerMonth)) {
    assertFiniteNumber(rawVal, `streamTonsPerMonth.${k}`);
    if (rawVal < 0) {
      throw new RangeError(`streamTonsPerMonth.${k} must be non-negative`);
    }
  }

  let totalInputTons = 0;
  for (const key of Object.keys(MATERIAL_STREAMS)) {
    totalInputTons += Number(streamTonsPerMonth[key] ?? 0);
  }

  const effectiveMoisture = clamp(moisturePct / 100, 0, 0.6);
  const thresholdBaseYield = 1 - 0.008 * contaminationPenaltyThresholdPct;
  const contamYield =
    contaminationPct <= contaminationPenaltyThresholdPct
      ? 1 - 0.008 * contaminationPct
      : Math.max(
          0.20,
          thresholdBaseYield -
            0.025 * (contaminationPct - contaminationPenaltyThresholdPct),
        );

  const rejectPenaltyActive =
    contaminationPct > contaminationPenaltyThresholdPct;

  const streams = {};
  let totalRecoverableTons = 0;
  let totalResidualTons = 0;
  let avoidedMtCO2ePerYear = 0;
  let commodityRevenueUsd = 0;
  let avoidedTippingUsd = 0;
  let mrfCostUsd = 0;
  let rejectSurchargeUsd = 0;

  if (totalInputTons === 0) {
    for (const [key, meta] of Object.entries(MATERIAL_STREAMS)) {
      streams[key] = {
        id: key,
        name: meta.name,
        inputTons: 0,
        moistureYield: 1,
        contamYield,
        recoverableTons: 0,
        residualTons: 0,
        avoidedMtCO2ePerYear: 0,
        commodityRevenueUsd: 0,
        avoidedTippingUsd: 0,
        processingCostUsd: 0,
        rejectSurchargeUsd: 0,
      };
    }
    return {
      totalInputTons: 0,
      totalRecoverableTons: 0,
      totalResidualTons: 0,
      diversionRatePct: 0,
      avoidedMtCO2ePerYear: 0,
      commodityRevenueUsd: 0,
      avoidedTippingUsd: 0,
      mrfCostUsd: 0,
      rejectSurchargeUsd: 0,
      netMonthlyEconomicsUsd: 0,
      rejectPenaltyActive: false,
      baleRejectionRisk: "Low",
      contaminationPct,
      moisturePct,
      streams,
    };
  }

  for (const [key, meta] of Object.entries(MATERIAL_STREAMS)) {
    const inputTons = Number(streamTonsPerMonth[key] ?? 0);

    if (key === "residual") {
      streams[key] = {
        id: key,
        name: meta.name,
        inputTons,
        moistureYield: 0,
        contamYield: 0,
        recoverableTons: 0,
        residualTons: inputTons,
        avoidedMtCO2ePerYear: 0,
        commodityRevenueUsd: 0,
        avoidedTippingUsd: 0,
        processingCostUsd: 0,
        rejectSurchargeUsd: 0,
      };
      totalResidualTons += inputTons;
      continue;
    }

    if (key === "food_organics") {
      const moistureYield = 1.0;
      const recoverableTons = inputTons * contamYield;
      const residualTons = inputTons - recoverableTons;
      const streamMtCo2e = recoverableTons * 12 * meta.warmFactorMtPerTon;
      const streamTipping = recoverableTons * meta.tippingSavedUsdPerTon;
      const streamProcessing = inputTons * meta.compostingFeeUsdPerTon;

      streams[key] = {
        id: key,
        name: meta.name,
        inputTons,
        moistureYield,
        contamYield,
        recoverableTons,
        residualTons,
        avoidedMtCO2ePerYear: streamMtCo2e,
        commodityRevenueUsd: 0,
        avoidedTippingUsd: streamTipping,
        processingCostUsd: streamProcessing,
        rejectSurchargeUsd: 0,
      };

      totalRecoverableTons += recoverableTons;
      totalResidualTons += residualTons;
      avoidedMtCO2ePerYear += streamMtCo2e;
      avoidedTippingUsd += streamTipping;
      mrfCostUsd += streamProcessing;
      continue;
    }

    const moistureCoef =
      occMoistureExempt && key === "corrugated" ? 0 : meta.moisturePenaltyCoef;
    const moistureYield = Math.max(0.35, 1 - moistureCoef * effectiveMoisture);
    const recoverableTons = inputTons * moistureYield * contamYield;
    const residualTons = inputTons - recoverableTons;
    const streamMtCo2e = recoverableTons * 12 * meta.warmFactorMtPerTon;
    const streamRevenue = recoverableTons * meta.mrfValueUsdPerTon;
    const streamTipping = recoverableTons * meta.tippingSavedUsdPerTon;
    const streamProcessing = inputTons * mrfProcessingFeePerTon;
    const streamReject = rejectPenaltyActive
      ? inputTons * REJECT_SURCHARGE_USD_PER_TON
      : 0;

    streams[key] = {
      id: key,
      name: meta.name,
      inputTons,
      moistureYield,
      contamYield,
      recoverableTons,
      residualTons,
      avoidedMtCO2ePerYear: streamMtCo2e,
      commodityRevenueUsd: streamRevenue,
      avoidedTippingUsd: streamTipping,
      processingCostUsd: streamProcessing,
      rejectSurchargeUsd: streamReject,
    };

    totalRecoverableTons += recoverableTons;
    totalResidualTons += residualTons;
    avoidedMtCO2ePerYear += streamMtCo2e;
    commodityRevenueUsd += streamRevenue;
    avoidedTippingUsd += streamTipping;
    mrfCostUsd += streamProcessing + streamReject;
    rejectSurchargeUsd += streamReject;
  }

  const diversionRatePct = (totalRecoverableTons / totalInputTons) * 100;
  const netMonthlyEconomicsUsd =
    commodityRevenueUsd + avoidedTippingUsd - mrfCostUsd;

  let baleRejectionRisk = "Low";
  if (rejectPenaltyActive || moisturePct > 35) {
    baleRejectionRisk = "High";
  } else if (
    contaminationPct > contaminationPenaltyThresholdPct * 0.75 ||
    moisturePct > 20
  ) {
    baleRejectionRisk = "Elevated";
  }

  return {
    totalInputTons,
    totalRecoverableTons,
    totalResidualTons,
    diversionRatePct,
    avoidedMtCO2ePerYear,
    commodityRevenueUsd,
    avoidedTippingUsd,
    mrfCostUsd,
    rejectSurchargeUsd,
    netMonthlyEconomicsUsd,
    rejectPenaltyActive,
    baleRejectionRisk,
    contaminationPct,
    moisturePct,
    streams,
  };
}

function evaluateZoneWithInterventions(zone, interventionIds) {
  let contamPct = Number(zone.baselineContamPct);
  let capturePct = Number(zone.baselineCapturePct);
  let moisturePct = Number(zone.baselineMoisturePct ?? 18);
  let occMoistureExempt = false;
  let organicsCaptureBonusPp = 0;
  let extraMonthlySavingsUsd = 0;

  for (const id of interventionIds) {
    const spec = INTERVENTION_CATALOG[id];
    if (!spec) {
      continue;
    }
    contamPct += spec.contamDeltaPp ?? 0;
    if (spec.organicsOnlyBoost) {
      organicsCaptureBonusPp += spec.captureDeltaPp ?? 0;
    } else {
      capturePct += spec.captureDeltaPp ?? 0;
    }
    if (spec.moistureDeltaPct) {
      moisturePct += spec.moistureDeltaPct;
    }
    if (spec.eliminatesOccMoistureDowngrade) {
      occMoistureExempt = true;
    }
    if (spec.monthlyRoutingSavingsUsd) {
      extraMonthlySavingsUsd += spec.monthlyRoutingSavingsUsd;
    }
  }

  contamPct = clamp(contamPct, 2, 100);
  capturePct = clamp(capturePct, 0, 98);
  moisturePct = clamp(moisturePct, 0, 100);

  const streamTonsPerMonth = {};
  let uncapturedToResidual = 0;
  for (const key of Object.keys(MATERIAL_STREAMS)) {
    const share = Number(zone.streamShares?.[key] ?? 0);
    const gross = zone.monthlyTons * share;
    if (key === "residual") {
      streamTonsPerMonth.residual = (streamTonsPerMonth.residual ?? 0) + gross;
      continue;
    }
    const effectiveCapturePct =
      key === "food_organics"
        ? clamp(capturePct + organicsCaptureBonusPp, 0, 98)
        : capturePct;
    const captured = gross * (effectiveCapturePct / 100);
    streamTonsPerMonth[key] = captured;
    uncapturedToResidual += gross - captured;
  }
  streamTonsPerMonth.residual =
    (streamTonsPerMonth.residual ?? 0) + uncapturedToResidual;

  const evalResult = evaluateSiteDiversion({
    streamTonsPerMonth,
    contaminationPct: contamPct,
    moisturePct,
    occMoistureExempt,
  });

  return {
    ...evalResult,
    effectiveContamPct: contamPct,
    effectiveCapturePct: capturePct,
    effectiveMoisturePct: moisturePct,
    extraMonthlySavingsUsd,
    totalNetMonthlyUsd: evalResult.netMonthlyEconomicsUsd + extraMonthlySavingsUsd,
  };
}

function scorePortfolio(zones, selectedMap) {
  let totalCostUsd = 0;
  let beforeInput = 0;
  let beforeRecov = 0;
  let beforeCo2 = 0;
  let beforeNet = 0;

  let afterInput = 0;
  let afterRecov = 0;
  let afterCo2 = 0;
  let afterNet = 0;

  const zoneDetails = [];

  for (const zone of zones) {
    const base = evaluateZoneWithInterventions(zone, []);
    const pickedIds = Array.from(selectedMap.get(zone.id) ?? []);
    const after = evaluateZoneWithInterventions(zone, pickedIds);

    let zoneCost = 0;
    for (const id of pickedIds) {
      zoneCost += INTERVENTION_CATALOG[id].costUsd;
    }
    totalCostUsd += zoneCost;

    beforeInput += base.totalInputTons;
    beforeRecov += base.totalRecoverableTons;
    beforeCo2 += base.avoidedMtCO2ePerYear;
    beforeNet += base.totalNetMonthlyUsd;

    afterInput += after.totalInputTons;
    afterRecov += after.totalRecoverableTons;
    afterCo2 += after.avoidedMtCO2ePerYear;
    afterNet += after.totalNetMonthlyUsd;

    zoneDetails.push({
      zoneId: zone.id,
      zoneName: zone.name,
      monthlyTons: zone.monthlyTons,
      beforeDiversionPct: base.diversionRatePct,
      afterDiversionPct: after.diversionRatePct,
      deltaDiversionPct: after.diversionRatePct - base.diversionRatePct,
      deltaMtCO2eYear: after.avoidedMtCO2ePerYear - base.avoidedMtCO2ePerYear,
      monthlyNetGainUsd: after.totalNetMonthlyUsd - base.totalNetMonthlyUsd,
      costUsd: zoneCost,
      selectedInterventions: pickedIds.map((id) => INTERVENTION_CATALOG[id]),
    });
  }

  const beforeDiversionPct =
    beforeInput > 0 ? (beforeRecov / beforeInput) * 100 : 0;
  const afterDiversionPct =
    afterInput > 0 ? (afterRecov / afterInput) * 100 : 0;
  const deltaMtCO2eYear = afterCo2 - beforeCo2;
  const monthlyNetGainUsd = afterNet - beforeNet;
  const objective = deltaMtCO2eYear * 65 + monthlyNetGainUsd * 12;

  return {
    totalCostUsd,
    before: {
      diversionRatePct: beforeDiversionPct,
      avoidedMtCO2ePerYear: beforeCo2,
      netMonthlyEconomicsUsd: beforeNet,
    },
    after: {
      diversionRatePct: afterDiversionPct,
      avoidedMtCO2ePerYear: afterCo2,
      netMonthlyEconomicsUsd: afterNet,
    },
    deltaDiversionPct: afterDiversionPct - beforeDiversionPct,
    deltaMtCO2eYear,
    monthlyNetGainUsd,
    objective,
    zoneDetails,
  };
}

export function optimizeBinAllocation(zones, budgetUsd) {
  if (!Array.isArray(zones)) {
    throw new RangeError("zones must be an array");
  }
  assertFiniteNumber(budgetUsd, "budgetUsd");
  if (budgetUsd < 0) {
    throw new RangeError("budgetUsd must be non-negative");
  }

  for (const zone of zones) {
    if (!zone || typeof zone !== "object" || !zone.id) {
      throw new RangeError("Each zone must have a valid id");
    }
    assertFiniteNumber(zone.monthlyTons, `zone(${zone.id}).monthlyTons`);
    if (zone.monthlyTons < 0) {
      throw new RangeError(`zone(${zone.id}).monthlyTons must be non-negative`);
    }
    assertRange(
      zone.baselineContamPct,
      0,
      100,
      `zone(${zone.id}).baselineContamPct`,
    );
    assertRange(
      zone.baselineCapturePct,
      0,
      100,
      `zone(${zone.id}).baselineCapturePct`,
    );
  }

  const selectedMap = new Map();
  for (const zone of zones) {
    selectedMap.set(zone.id, new Set());
  }

  const interventionKeys = Object.keys(INTERVENTION_CATALOG);
  let currentScore = scorePortfolio(zones, selectedMap);

  // Greedy marginal score-per-dollar selection
  while (true) {
    let bestCandidate = null;
    const remainingBudget = budgetUsd - currentScore.totalCostUsd;

    for (const zone of zones) {
      const picked = selectedMap.get(zone.id);
      const baseZone = evaluateZoneWithInterventions(zone, Array.from(picked));

      for (const intId of interventionKeys) {
        if (picked.has(intId)) {
          continue;
        }
        const item = INTERVENTION_CATALOG[intId];
        if (item.costUsd > remainingBudget) {
          continue;
        }
        const nextSet = [...picked, intId];
        const nextZone = evaluateZoneWithInterventions(zone, nextSet);
        const marginalCo2 =
          nextZone.avoidedMtCO2ePerYear - baseZone.avoidedMtCO2ePerYear;
        const marginalAnnualEcon =
          (nextZone.totalNetMonthlyUsd - baseZone.totalNetMonthlyUsd) * 12;
        const marginalValue = marginalCo2 * 65 + marginalAnnualEcon;

        if (marginalValue <= 0) {
          continue;
        }
        const scorePerDollar = marginalValue / item.costUsd;
        if (!bestCandidate || scorePerDollar > bestCandidate.scorePerDollar) {
          bestCandidate = {
            zoneId: zone.id,
            intId,
            scorePerDollar,
          };
        }
      }
    }

    if (!bestCandidate) {
      break;
    }
    selectedMap.get(bestCandidate.zoneId).add(bestCandidate.intId);
    currentScore = scorePortfolio(zones, selectedMap);
  }

  // 1-swap local search refinement within budget
  let improved = true;
  while (improved) {
    improved = false;
    const activePairs = [];
    for (const zone of zones) {
      for (const intId of selectedMap.get(zone.id)) {
        activePairs.push({ zoneId: zone.id, intId });
      }
    }

    for (const removePair of activePairs) {
      const removedCost = INTERVENTION_CATALOG[removePair.intId].costUsd;
      selectedMap.get(removePair.zoneId).delete(removePair.intId);

      const availBudget =
        budgetUsd - (currentScore.totalCostUsd - removedCost);

      let bestSwapTarget = null;
      let bestSwapScore = currentScore;

      for (const zone of zones) {
        const picked = selectedMap.get(zone.id);
        for (const addId of interventionKeys) {
          if (
            picked.has(addId) ||
            (zone.id === removePair.zoneId && addId === removePair.intId)
          ) {
            continue;
          }
          if (INTERVENTION_CATALOG[addId].costUsd > availBudget) {
            continue;
          }
          picked.add(addId);
          const candidateScore = scorePortfolio(zones, selectedMap);
          if (
            candidateScore.totalCostUsd <= budgetUsd &&
            candidateScore.objective > bestSwapScore.objective + 1e-6
          ) {
            bestSwapScore = candidateScore;
            bestSwapTarget = { zoneId: zone.id, intId: addId };
          }
          picked.delete(addId);
        }
      }

      if (bestSwapTarget) {
        selectedMap.get(bestSwapTarget.zoneId).add(bestSwapTarget.intId);
        currentScore = bestSwapScore;
        improved = true;
        break;
      } else {
        selectedMap.get(removePair.zoneId).add(removePair.intId);
      }
    }
  }

  const selectedInterventions = [];
  for (const zone of zones) {
    for (const intId of selectedMap.get(zone.id)) {
      const item = INTERVENTION_CATALOG[intId];
      selectedInterventions.push({
        zoneId: zone.id,
        zoneName: zone.name,
        interventionId: intId,
        interventionName: item.name,
        costUsd: item.costUsd,
      });
    }
  }

  const paybackMonths =
    currentScore.totalCostUsd > 0 && currentScore.monthlyNetGainUsd > 0
      ? currentScore.totalCostUsd / currentScore.monthlyNetGainUsd
      : null;

  return {
    budgetUsd,
    selectedInterventions,
    totalCostUsd: currentScore.totalCostUsd,
    remainingBudgetUsd: budgetUsd - currentScore.totalCostUsd,
    before: currentScore.before,
    after: currentScore.after,
    deltaDiversionPct: currentScore.deltaDiversionPct,
    deltaMtCO2eYear: currentScore.deltaMtCO2eYear,
    monthlyNetGainUsd: currentScore.monthlyNetGainUsd,
    paybackMonths,
    zoneDetails: currentScore.zoneDetails,
  };
}

function euclideanKm(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function routeRoadKm(stops) {
  if (!stops.length) {
    return 0;
  }
  const depot = { x: 0, y: 0 };
  let total = euclideanKm(depot, stops[0]);
  for (let i = 0; i < stops.length - 1; i++) {
    total += euclideanKm(stops[i], stops[i + 1]);
  }
  total += euclideanKm(stops[stops.length - 1], depot);
  return total * ROAD_TORTUOSITY_FACTOR;
}

function twoOptRefine(stops) {
  if (stops.length < 3) {
    return stops.slice();
  }
  let route = stops.slice();
  let bestDist = routeRoadKm(route);
  let improved = true;

  while (improved) {
    improved = false;
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const candidate = route
          .slice(0, i)
          .concat(route.slice(i, j + 1).reverse(), route.slice(j + 1));
        const candidateDist = routeRoadKm(candidate);
        if (candidateDist + 1e-9 < bestDist) {
          route = candidate;
          bestDist = candidateDist;
          improved = true;
        }
      }
    }
  }
  return route;
}

function nearestNeighborOrder(stops) {
  const remaining = stops.slice();
  const ordered = [];
  let current = { x: 0, y: 0 };

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = euclideanKm(current, remaining[0]);
    for (let i = 1; i < remaining.length; i++) {
      const d = euclideanKm(current, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    current = picked;
  }
  return ordered;
}

function computeStaticBaselineKm(nodes, truckCapacityKg) {
  if (!nodes.length) {
    return { staticBaselineKm: 0, staticTrips: [] };
  }
  const staticTrips = [];
  let currentStops = [];
  let currentLoad = 0;

  for (const node of nodes) {
    if (node.currentLoadKg > truckCapacityKg) {
      if (currentStops.length > 0) {
        staticTrips.push(currentStops);
        currentStops = [];
        currentLoad = 0;
      }
      staticTrips.push([node]);
      continue;
    }
    if (
      currentStops.length > 0 &&
      currentLoad + node.currentLoadKg > truckCapacityKg
    ) {
      staticTrips.push(currentStops);
      currentStops = [node];
      currentLoad = node.currentLoadKg;
    } else {
      currentStops.push(node);
      currentLoad += node.currentLoadKg;
    }
  }
  if (currentStops.length > 0) {
    staticTrips.push(currentStops);
  }

  let totalKm = 0;
  for (const stops of staticTrips) {
    totalKm += routeRoadKm(stops);
  }
  return { staticBaselineKm: totalKm, staticTrips };
}

export function optimizeCollectionRoute(
  nodes,
  truckCapacityKg,
  fillThresholdPct = 65,
) {
  if (!Array.isArray(nodes)) {
    throw new RangeError("nodes must be an array");
  }
  assertFiniteNumber(truckCapacityKg, "truckCapacityKg");
  if (truckCapacityKg <= 0) {
    throw new RangeError("truckCapacityKg must be greater than 0");
  }
  assertRange(fillThresholdPct, 0, 100, "fillThresholdPct");

  for (const node of nodes) {
    if (!node || typeof node !== "object") {
      throw new RangeError("Each route node must be an object");
    }
    assertFiniteNumber(node.x, `node(${node.id}).x`);
    assertFiniteNumber(node.y, `node(${node.id}).y`);
    assertFiniteNumber(node.currentLoadKg, `node(${node.id}).currentLoadKg`);
    if (node.currentLoadKg < 0) {
      throw new RangeError(`node(${node.id}).currentLoadKg must be non-negative`);
    }
    assertRange(node.fillPct, 0, 100, `node(${node.id}).fillPct`);
  }

  const { staticBaselineKm, staticTrips } = computeStaticBaselineKm(
    nodes,
    truckCapacityKg,
  );

  const qualified = nodes.filter((n) => n.fillPct >= fillThresholdPct);
  const skippedNodes = nodes.filter((n) => n.fillPct < fillThresholdPct);

  if (qualified.length === 0) {
    const distanceSavedKm = staticBaselineKm;
    const fuelSavedLiters = distanceSavedKm * TRUCK_DIESEL_LITERS_PER_KM;
    const collectionCo2eSavedKg = fuelSavedLiters * DIESEL_CO2E_KG_PER_LITER;
    return {
      staticBaselineKm,
      staticTrips,
      optimizedKm: 0,
      distanceSavedKm,
      distanceSavedPct: staticBaselineKm > 0 ? 100 : 0,
      fuelSavedLiters,
      collectionCo2eSavedKg,
      qualifiedCount: 0,
      skippedCount: skippedNodes.length,
      skippedNodes,
      trips: [],
    };
  }

  const trips = [];
  const normalPool = [];

  for (const node of qualified) {
    if (node.currentLoadKg > truckCapacityKg) {
      trips.push({
        tripIndex: trips.length + 1,
        stops: [node],
        loadKg: node.currentLoadKg,
        capacityKg: truckCapacityKg,
        overCapacity: true,
        distanceKm: routeRoadKm([node]),
      });
    } else {
      normalPool.push(node);
    }
  }

  // Partition normal-load qualified bins into capacity-feasible trips via nearest feasible neighbor
  const remaining = normalPool.slice();
  while (remaining.length > 0) {
    const cluster = [];
    let clusterLoad = 0;
    let anchor = { x: 0, y: 0 };

    while (remaining.length > 0) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        if (clusterLoad + remaining[i].currentLoadKg <= truckCapacityKg) {
          const d = euclideanKm(anchor, remaining[i]);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }
      if (bestIdx === -1) {
        break;
      }
      const [picked] = remaining.splice(bestIdx, 1);
      cluster.push(picked);
      clusterLoad += picked.currentLoadKg;
      anchor = picked;
    }

    const nnRoute = nearestNeighborOrder(cluster);
    const refined = twoOptRefine(nnRoute);
    trips.push({
      tripIndex: trips.length + 1,
      stops: refined,
      loadKg: clusterLoad,
      capacityKg: truckCapacityKg,
      overCapacity: false,
      distanceKm: routeRoadKm(refined),
    });
  }

  const optimizedKm = trips.reduce((acc, t) => acc + t.distanceKm, 0);
  const distanceSavedKm = Math.max(0, staticBaselineKm - optimizedKm);
  const distanceSavedPct =
    staticBaselineKm > 0 ? (distanceSavedKm / staticBaselineKm) * 100 : 0;
  const fuelSavedLiters = distanceSavedKm * TRUCK_DIESEL_LITERS_PER_KM;
  const collectionCo2eSavedKg = fuelSavedLiters * DIESEL_CO2E_KG_PER_LITER;

  return {
    staticBaselineKm,
    staticTrips,
    optimizedKm,
    distanceSavedKm,
    distanceSavedPct,
    fuelSavedLiters,
    collectionCo2eSavedKg,
    qualifiedCount: qualified.length,
    skippedCount: skippedNodes.length,
    skippedNodes,
    trips,
  };
}

export function parseCsvRows(csvText) {
  if (typeof csvText !== "string") {
    throw new RangeError("csvText must be a string");
  }
  const text = csvText.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new RangeError("Unterminated quoted field in CSV input");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

const STREAM_NAME_LOOKUP = (() => {
  const map = new Map();
  for (const [id, meta] of Object.entries(MATERIAL_STREAMS)) {
    map.set(id.toLowerCase(), id);
    map.set(meta.name.toLowerCase(), id);
  }
  map.set("occ", "corrugated");
  map.set("cardboard", "corrugated");
  map.set("organics", "food_organics");
  map.set("food", "food_organics");
  map.set("plastics", "pet_hdpe");
  map.set("rigid plastics", "pet_hdpe");
  map.set("e-waste", "ewaste");
  return map;
})();

export function parseWasteAuditCsv(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new RangeError(
      "CSV must include a header row and at least one material row",
    );
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const streamCol = headers.findIndex(
    (h) => h === "stream" || h === "stream_id" || h === "material",
  );
  const tonsCol = headers.findIndex(
    (h) =>
      h === "tons_per_month" ||
      h === "monthly_tons" ||
      h === "tons" ||
      h === "mass_tons",
  );
  const contamCol = headers.findIndex(
    (h) => h === "contamination_pct" || h === "contamination",
  );
  const moistureCol = headers.findIndex(
    (h) => h === "moisture_pct" || h === "moisture",
  );

  if (streamCol === -1 || tonsCol === -1) {
    throw new RangeError(
      "CSV header must contain 'stream' (or 'stream_id') and 'tons_per_month' (or 'tons')",
    );
  }

  const streamTonsPerMonth = {};
  for (const key of Object.keys(MATERIAL_STREAMS)) {
    streamTonsPerMonth[key] = 0;
  }

  let contaminationPct = null;
  let moisturePct = null;
  let rowsParsed = 0;

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const rawStream = (cols[streamCol] ?? "").trim().toLowerCase();
    if (!rawStream) {
      continue;
    }
    const streamId = STREAM_NAME_LOOKUP.get(rawStream);
    if (!streamId) {
      throw new RangeError(`Unknown material stream '${cols[streamCol]}' on row ${r + 1}`);
    }

    const rawTons = (cols[tonsCol] ?? "").trim();
    const tons = Number(rawTons);
    if (rawTons === "" || !Number.isFinite(tons) || tons < 0) {
      throw new RangeError(`Invalid non-negative tonnage '${rawTons}' on row ${r + 1}`);
    }
    streamTonsPerMonth[streamId] += tons;
    rowsParsed++;

    if (contamCol !== -1 && (cols[contamCol] ?? "").trim() !== "") {
      const c = Number(cols[contamCol].trim());
      assertRange(c, 0, 100, `row ${r + 1} contamination_pct`);
      contaminationPct = c;
    }
    if (moistureCol !== -1 && (cols[moistureCol] ?? "").trim() !== "") {
      const m = Number(cols[moistureCol].trim());
      assertRange(m, 0, 100, `row ${r + 1} moisture_pct`);
      moisturePct = m;
    }
  }

  if (rowsParsed === 0) {
    throw new RangeError("No valid material stream rows found in CSV");
  }

  return {
    streamTonsPerMonth,
    contaminationPct,
    moisturePct,
    rowsParsed,
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDiversionReportCsv(report) {
  if (!report || typeof report !== "object" || !report.streams) {
    throw new RangeError("exportDiversionReportCsv requires a valid diversion report");
  }

  const lines = [];
  lines.push(
    [
      "stream_id",
      "stream_name",
      "input_tons_per_month",
      "recoverable_tons_per_month",
      "residual_tons_per_month",
      "avoided_mtco2e_per_year",
      "commodity_revenue_usd",
      "avoided_tipping_usd",
      "processing_cost_usd",
      "reject_surcharge_usd",
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  for (const key of Object.keys(MATERIAL_STREAMS)) {
    const s = report.streams[key];
    if (!s) {
      continue;
    }
    lines.push(
      [
        s.id,
        s.name,
        s.inputTons.toFixed(3),
        s.recoverableTons.toFixed(3),
        s.residualTons.toFixed(3),
        s.avoidedMtCO2ePerYear.toFixed(3),
        s.commodityRevenueUsd.toFixed(2),
        s.avoidedTippingUsd.toFixed(2),
        s.processingCostUsd.toFixed(2),
        s.rejectSurchargeUsd.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  lines.push(
    [
      "TOTAL",
      `Diversion ${report.diversionRatePct.toFixed(2)}% | Contamination ${report.contaminationPct.toFixed(1)}% | Moisture ${report.moisturePct.toFixed(1)}%`,
      report.totalInputTons.toFixed(3),
      report.totalRecoverableTons.toFixed(3),
      report.totalResidualTons.toFixed(3),
      report.avoidedMtCO2ePerYear.toFixed(3),
      report.commodityRevenueUsd.toFixed(2),
      report.avoidedTippingUsd.toFixed(2),
      report.mrfCostUsd.toFixed(2),
      report.rejectSurchargeUsd.toFixed(2),
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
