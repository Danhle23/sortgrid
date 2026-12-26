import {
  BASELINE_ROUTE_NODES,
  BASELINE_ZONES,
  MATERIAL_STREAMS,
  buildBaselineSiteStreamTons,
  evaluateSiteDiversion,
  exportDiversionReportCsv,
  optimizeBinAllocation,
  optimizeCollectionRoute,
  parseWasteAuditCsv,
} from "./engine.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const state = {
  streamTonsPerMonth: buildBaselineSiteStreamTons(BASELINE_ZONES),
  contaminationPct: 14.5,
  moisturePct: 19,
  mrfProcessingFeePerTon: 42,
  contaminationPenaltyThresholdPct: 12,
  budgetUsd: 4500,
  fillThresholdPct: 65,
  truckCapacityKg: 1200,
  latestReport: null,
};

const els = {
  statusBanner: document.getElementById("status-banner"),
  csvFileInput: document.getElementById("csv-file-input"),
  btnImportCsv: document.getElementById("btn-import-csv"),
  btnLoadBaseline: document.getElementById("btn-load-baseline"),
  btnExportCsv: document.getElementById("btn-export-csv"),

  contamRange: document.getElementById("input-contam-range"),
  contamNum: document.getElementById("input-contam-num"),
  moistureRange: document.getElementById("input-moisture-range"),
  moistureNum: document.getElementById("input-moisture-num"),
  mrfFee: document.getElementById("input-mrf-fee"),
  penaltyThreshold: document.getElementById("input-penalty-threshold"),

  kpiDiversion: document.getElementById("kpi-diversion"),
  kpiDiversionSub: document.getElementById("kpi-diversion-sub"),
  kpiCo2: document.getElementById("kpi-co2"),
  kpiNetUsd: document.getElementById("kpi-net-usd"),
  kpiNetSub: document.getElementById("kpi-net-sub"),
  kpiRisk: document.getElementById("kpi-risk"),
  kpiRiskSub: document.getElementById("kpi-risk-sub"),
  streamTableBody: document.getElementById("stream-table-body"),

  budgetRange: document.getElementById("input-budget-range"),
  budgetNum: document.getElementById("input-budget-num"),
  optimizerSummaryReadout: document.getElementById("optimizer-summary-readout"),
  optCapex: document.getElementById("opt-capex"),
  optRemaining: document.getElementById("opt-remaining"),
  optDiversionLift: document.getElementById("opt-diversion-lift"),
  optDiversionRange: document.getElementById("opt-diversion-range"),
  optCo2Lift: document.getElementById("opt-co2-lift"),
  optPayback: document.getElementById("opt-payback"),
  optMonthlyGain: document.getElementById("opt-monthly-gain"),
  zoneTableBody: document.getElementById("zone-table-body"),

  fillRange: document.getElementById("input-fill-range"),
  fillNum: document.getElementById("input-fill-num"),
  capacityRange: document.getElementById("input-capacity-range"),
  capacityNum: document.getElementById("input-capacity-num"),
  overCapacityNotice: document.getElementById("over-capacity-notice"),
  routeStaticKm: document.getElementById("route-static-km"),
  routeOptKm: document.getElementById("route-opt-km"),
  routeCountsSub: document.getElementById("route-counts-sub"),
  routeSavedKm: document.getElementById("route-saved-km"),
  routeSavedPct: document.getElementById("route-saved-pct"),
  routeCo2Saved: document.getElementById("route-co2-saved"),
  routeFuelSaved: document.getElementById("route-fuel-saved"),
  routeSvg: document.getElementById("route-svg"),
  routeTableBody: document.getElementById("route-table-body"),
  combinedImpactFigure: document.getElementById("combined-impact-figure"),
};

function fmtUsd(value) {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded).toLocaleString("en-US");
  return rounded < 0 ? `-$${abs}` : `$${abs}`;
}

function setStatus(message, tone = "idle") {
  els.statusBanner.textContent = message;
  els.statusBanner.dataset.tone = tone;
  els.statusBanner.hidden = !message || tone === "idle";
}

function buildStreamTableRows() {
  els.streamTableBody.replaceChildren();
  const keys = Object.keys(MATERIAL_STREAMS);

  keys.forEach((key, idx) => {
    const meta = MATERIAL_STREAMS[key];
    const code = `ST-0${idx + 1}`;

    const tr = document.createElement("tr");
    tr.dataset.streamId = key;

    const tdCode = document.createElement("td");
    tdCode.className = "code";
    tdCode.textContent = code;

    const tdName = document.createElement("td");
    tdName.textContent = meta.name;

    const tdInput = document.createElement("td");
    tdInput.className = "num";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "5000";
    input.step = "0.1";
    input.className = "input-box input-box--compact";
    input.value = String(state.streamTonsPerMonth[key] ?? 0);
    input.setAttribute("aria-label", `${meta.name} monthly tons`);
    input.dataset.streamInput = key;
    input.addEventListener("input", () => {
      const parsed = Number(input.value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        setStatus(`Enter a non-negative tonnage for ${meta.name}.`, "error");
        return;
      }
      state.streamTonsPerMonth[key] = parsed;
      setStatus("Site stream tonnage updated.", "idle");
      renderAuditAndCombined();
    });
    tdInput.appendChild(input);

    const tdRecov = document.createElement("td");
    tdRecov.className = "num";
    tdRecov.dataset.cell = "recoverable";

    const tdResid = document.createElement("td");
    tdResid.className = "num";
    tdResid.dataset.cell = "residual";

    const tdCo2 = document.createElement("td");
    tdCo2.className = "num";
    tdCo2.dataset.cell = "co2";

    const tdVal = document.createElement("td");
    tdVal.className = "num";
    tdVal.dataset.cell = "value";

    tr.append(tdCode, tdName, tdInput, tdRecov, tdResid, tdCo2, tdVal);
    els.streamTableBody.appendChild(tr);
  });
}

function syncStreamInputsFromState() {
  for (const input of els.streamTableBody.querySelectorAll("input[data-stream-input]")) {
    const key = input.dataset.streamInput;
    input.value = String(state.streamTonsPerMonth[key] ?? 0);
  }
}

function renderAuditAndCombined() {
  let report;
  try {
    report = evaluateSiteDiversion({
      streamTonsPerMonth: state.streamTonsPerMonth,
      contaminationPct: state.contaminationPct,
      moisturePct: state.moisturePct,
      mrfProcessingFeePerTon: state.mrfProcessingFeePerTon,
      contaminationPenaltyThresholdPct: state.contaminationPenaltyThresholdPct,
    });
  } catch (err) {
    setStatus(err.message, "error");
    return;
  }

  state.latestReport = report;
  els.kpiDiversion.textContent = `${report.diversionRatePct.toFixed(1)}%`;
  els.kpiDiversionSub.textContent = `${report.totalRecoverableTons.toFixed(1)} / ${report.totalInputTons.toFixed(1)} tons recovered`;
  els.kpiCo2.textContent = report.avoidedMtCO2ePerYear.toFixed(1);
  els.kpiNetUsd.textContent = fmtUsd(report.netMonthlyEconomicsUsd);
  els.kpiNetSub.textContent = `Revenue ${fmtUsd(report.commodityRevenueUsd)} + tipping ${fmtUsd(report.avoidedTippingUsd)} minus ${fmtUsd(report.mrfCostUsd)}`;
  els.kpiRisk.textContent = report.baleRejectionRisk;
  els.kpiRisk.dataset.risk = report.baleRejectionRisk;
  els.kpiRiskSub.textContent = report.rejectPenaltyActive
    ? `${fmtUsd(report.rejectSurchargeUsd)} monthly reject surcharge`
    : "Below rejection threshold";

  for (const row of els.streamTableBody.querySelectorAll("tr[data-stream-id]")) {
    const id = row.dataset.streamId;
    const s = report.streams[id];
    if (!s) {
      continue;
    }
    const netStream =
      s.commodityRevenueUsd +
      s.avoidedTippingUsd -
      s.processingCostUsd -
      s.rejectSurchargeUsd;
    row.querySelector('[data-cell="recoverable"]').textContent =
      s.recoverableTons.toFixed(2);
    row.querySelector('[data-cell="residual"]').textContent =
      s.residualTons.toFixed(2);
    row.querySelector('[data-cell="co2"]').textContent =
      s.avoidedMtCO2ePerYear.toFixed(1);
    row.querySelector('[data-cell="value"]').textContent = fmtUsd(netStream);
  }

  renderCombinedImpact();
}

function renderOptimizer() {
  let plan;
  try {
    plan = optimizeBinAllocation(BASELINE_ZONES, state.budgetUsd);
  } catch (err) {
    setStatus(err.message, "error");
    return;
  }

  els.optCapex.textContent = fmtUsd(plan.totalCostUsd);
  els.optRemaining.textContent = `${fmtUsd(plan.remainingBudgetUsd)} remaining`;
  els.optDiversionLift.textContent = `+${plan.deltaDiversionPct.toFixed(1)} pp`;
  els.optDiversionRange.textContent = `${plan.before.diversionRatePct.toFixed(1)}% to ${plan.after.diversionRatePct.toFixed(1)}%`;
  els.optCo2Lift.textContent = `+${plan.deltaMtCO2eYear.toFixed(1)}`;
  els.optPayback.textContent =
    plan.paybackMonths === null ? "N/A" : `${plan.paybackMonths.toFixed(1)} mo`;
  els.optMonthlyGain.textContent = `${fmtUsd(plan.monthlyNetGainUsd)}/mo net operating gain`;
  els.optimizerSummaryReadout.textContent =
    plan.selectedInterventions.length === 0
      ? "No upgrades fit within the current budget."
      : `${plan.selectedInterventions.length} zone upgrades selected across ${new Set(plan.selectedInterventions.map((i) => i.zoneId)).size} zones.`;

  els.zoneTableBody.replaceChildren();
  for (const z of plan.zoneDetails) {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.textContent = z.zoneName;

    const tdTons = document.createElement("td");
    tdTons.className = "num";
    tdTons.textContent = z.monthlyTons.toFixed(1);

    const tdBefore = document.createElement("td");
    tdBefore.className = "num";
    tdBefore.textContent = `${z.beforeDiversionPct.toFixed(1)}%`;

    const tdAfter = document.createElement("td");
    tdAfter.className = "num";
    tdAfter.textContent = `${z.afterDiversionPct.toFixed(1)}%`;

    const tdUpgrades = document.createElement("td");
    tdUpgrades.textContent =
      z.selectedInterventions.length > 0
        ? z.selectedInterventions.map((u) => u.name).join("; ")
        : "None";

    const tdLift = document.createElement("td");
    tdLift.className = "num";
    tdLift.textContent = `+${z.deltaMtCO2eYear.toFixed(1)}`;

    tr.append(tdName, tdTons, tdBefore, tdAfter, tdUpgrades, tdLift);
    els.zoneTableBody.appendChild(tr);
  }
}

function createSvgElement(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function renderRouteSvg(routePlan) {
  const svg = els.routeSvg;
  svg.replaceChildren();

  const width = 640;
  const height = 400;
  const padLeft = 48;
  const padRight = 56;
  const padTop = 36;
  const padBottom = 40;
  const maxX = 6.2;
  const maxY = 3.8;

  const toPx = (x, y) => ({
    px: padLeft + (x / maxX) * (width - padLeft - padRight),
    py: height - padBottom - (y / maxY) * (height - padTop - padBottom),
  });

  // Grid lines
  for (let gx = 0; gx <= 6; gx += 1) {
    const { px } = toPx(gx, 0);
    svg.appendChild(
      createSvgElement("line", {
        x1: px,
        y1: padTop,
        x2: px,
        y2: height - padBottom,
        class: "svg-grid-line",
      }),
    );
  }
  for (let gy = 0; gy <= 3; gy += 1) {
    const { py } = toPx(0, gy);
    svg.appendChild(
      createSvgElement("line", {
        x1: padLeft,
        y1: py,
        x2: width - padRight,
        y2: py,
        class: "svg-grid-line",
      }),
    );
  }

  // Static milk-run dashed trips
  for (const staticStops of routePlan.staticTrips) {
    const pts = [{ x: 0, y: 0 }, ...staticStops, { x: 0, y: 0 }]
      .map((p) => {
        const { px, py } = toPx(p.x, p.y);
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(" ");
    svg.appendChild(
      createSvgElement("polyline", {
        points: pts,
        class: "svg-static-path",
      }),
    );
  }

  // Optimized 2-Opt trips
  const overCapIds = new Set();
  for (const trip of routePlan.trips) {
    if (trip.overCapacity) {
      for (const s of trip.stops) {
        overCapIds.add(s.id);
      }
    }
    const pts = [{ x: 0, y: 0 }, ...trip.stops, { x: 0, y: 0 }]
      .map((p) => {
        const { px, py } = toPx(p.x, p.y);
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(" ");
    svg.appendChild(
      createSvgElement("polyline", {
        points: pts,
        class: "svg-opt-path",
      }),
    );
  }

  // Depot marker
  const depotPos = toPx(0, 0);
  svg.appendChild(
    createSvgElement("rect", {
      x: depotPos.px - 7,
      y: depotPos.py - 7,
      width: 14,
      height: 14,
      class: "svg-depot",
    }),
  );
  const depotText = createSvgElement("text", {
    x: depotPos.px + 12,
    y: depotPos.py + 4,
    class: "svg-label",
  });
  depotText.textContent = "Depot (0,0)";
  svg.appendChild(depotText);

  // Nodes
  const skippedIds = new Set(routePlan.skippedNodes.map((n) => n.id));
  for (const node of BASELINE_ROUTE_NODES) {
    const { px, py } = toPx(node.x, node.y);
    const isSkipped = skippedIds.has(node.id);
    const isOver = overCapIds.has(node.id);
    const nodeClass = isSkipped
      ? "svg-node-skipped"
      : isOver
        ? "svg-node-over"
        : "svg-node-qualified";

    svg.appendChild(
      createSvgElement("rect", {
        x: px - 5,
        y: py - 5,
        width: 10,
        height: 10,
        class: nodeClass,
      }),
    );

    const label = createSvgElement("text", {
      x: px + 8,
      y: py - 6,
      class: isSkipped ? "svg-label svg-label--muted" : "svg-label",
    });
    label.textContent = `${node.id} (${node.fillPct}%)`;
    svg.appendChild(label);
  }
}

let latestRoutePlan = null;

function renderRoutes() {
  let plan;
  try {
    plan = optimizeCollectionRoute(
      BASELINE_ROUTE_NODES,
      state.truckCapacityKg,
      state.fillThresholdPct,
    );
  } catch (err) {
    setStatus(err.message, "error");
    return;
  }

  latestRoutePlan = plan;
  els.routeStaticKm.textContent = `${plan.staticBaselineKm.toFixed(1)} km`;
  els.routeOptKm.textContent = `${plan.optimizedKm.toFixed(1)} km`;
  els.routeCountsSub.textContent = `${plan.qualifiedCount} qualified, ${plan.skippedCount} skipped`;
  els.routeSavedKm.textContent = `${plan.distanceSavedKm.toFixed(1)} km`;
  els.routeSavedPct.textContent = `${plan.distanceSavedPct.toFixed(1)}% shorter`;
  els.routeCo2Saved.textContent = `${plan.collectionCo2eSavedKg.toFixed(1)} kg`;
  els.routeFuelSaved.textContent = `${plan.fuelSavedLiters.toFixed(1)} L diesel per cycle`;

  const overTrips = plan.trips.filter((t) => t.overCapacity);
  if (overTrips.length > 0) {
    const names = overTrips
      .map((t) => `${t.stops[0].id} (${t.loadKg} kg)`)
      .join(", ");
    els.overCapacityNotice.textContent = `Truck capacity (${state.truckCapacityKg} kg) is below single-stop loads for ${names}. Those stops are dispatched on dedicated single-stop trips.`;
    els.overCapacityNotice.hidden = false;
  } else {
    els.overCapacityNotice.textContent = "";
    els.overCapacityNotice.hidden = true;
  }

  renderRouteSvg(plan);

  els.routeTableBody.replaceChildren();
  if (plan.trips.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent =
      "No bins meet the current fill threshold; dispatch skipped.";
    tr.appendChild(td);
    els.routeTableBody.appendChild(tr);
  } else {
    for (const trip of plan.trips) {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.className = "code";
      tdId.textContent = `T-0${trip.tripIndex}`;

      const tdSeq = document.createElement("td");
      tdSeq.textContent = trip.stops.map((s) => s.id).join(", ");

      const tdLoad = document.createElement("td");
      tdLoad.className = "num";
      tdLoad.textContent = `${trip.loadKg} / ${trip.capacityKg}`;

      const tdDist = document.createElement("td");
      tdDist.className = "num";
      tdDist.textContent = trip.distanceKm.toFixed(1);

      const tdStatus = document.createElement("td");
      tdStatus.textContent = trip.overCapacity ? "Over capacity" : "Standard";

      tr.append(tdId, tdSeq, tdLoad, tdDist, tdStatus);
      els.routeTableBody.appendChild(tr);
    }
  }

  renderCombinedImpact();
}

function renderCombinedImpact() {
  const siteCo2 = state.latestReport
    ? state.latestReport.avoidedMtCO2ePerYear
    : 0;
  // Assume 260 collection cycles/yr (5 weekdays * 52 weeks) converted from kg to metric tons
  const routeCo2MtYr = latestRoutePlan
    ? (latestRoutePlan.collectionCo2eSavedKg * 260) / 1000
    : 0;
  els.combinedImpactFigure.textContent = `${(siteCo2 + routeCo2MtYr).toFixed(1)} MTCO2e/yr`;
}

function bindPairedControl(rangeEl, numEl, min, max, onValue) {
  const apply = (raw) => {
    const v = Number(raw);
    if (!Number.isFinite(v) || v < min || v > max) {
      setStatus(`Value must stay between ${min} and ${max}.`, "error");
      return;
    }
    rangeEl.value = String(Math.min(Number(rangeEl.max), Math.max(Number(rangeEl.min), v)));
    numEl.value = String(v);
    onValue(v);
  };
  rangeEl.addEventListener("input", () => apply(rangeEl.value));
  numEl.addEventListener("input", () => apply(numEl.value));
}

function initEvents() {
  bindPairedControl(els.contamRange, els.contamNum, 0, 100, (v) => {
    state.contaminationPct = v;
    setStatus("Contamination updated.", "idle");
    renderAuditAndCombined();
  });

  bindPairedControl(els.moistureRange, els.moistureNum, 0, 100, (v) => {
    state.moisturePct = v;
    setStatus("Moisture updated.", "idle");
    renderAuditAndCombined();
  });

  els.mrfFee.addEventListener("input", () => {
    const v = Number(els.mrfFee.value);
    if (!Number.isFinite(v) || v < 0) {
      setStatus("MRF processing fee must be non-negative.", "error");
      return;
    }
    state.mrfProcessingFeePerTon = v;
    renderAuditAndCombined();
  });

  els.penaltyThreshold.addEventListener("input", () => {
    const v = Number(els.penaltyThreshold.value);
    if (!Number.isFinite(v) || v < 0 || v > 100) {
      setStatus("Rejection threshold must be between 0 and 100%.", "error");
      return;
    }
    state.contaminationPenaltyThresholdPct = v;
    renderAuditAndCombined();
  });

  bindPairedControl(els.budgetRange, els.budgetNum, 0, 50000, (v) => {
    state.budgetUsd = v;
    renderOptimizer();
  });

  bindPairedControl(els.fillRange, els.fillNum, 0, 100, (v) => {
    state.fillThresholdPct = v;
    renderRoutes();
  });

  bindPairedControl(els.capacityRange, els.capacityNum, 50, 10000, (v) => {
    state.truckCapacityKg = v;
    renderRoutes();
  });

  els.btnLoadBaseline.addEventListener("click", () => {
    state.streamTonsPerMonth = buildBaselineSiteStreamTons(BASELINE_ZONES);
    state.contaminationPct = 14.5;
    state.moisturePct = 19;
    state.mrfProcessingFeePerTon = 42;
    state.contaminationPenaltyThresholdPct = 12;

    els.contamRange.value = "14.5";
    els.contamNum.value = "14.5";
    els.moistureRange.value = "19";
    els.moistureNum.value = "19";
    els.mrfFee.value = "42";
    els.penaltyThreshold.value = "12";

    syncStreamInputsFromState();
    renderAuditAndCombined();
    setStatus(
      "Campus baseline loaded across five zones totaling 42.6 tons per month.",
      "ok",
    );
  });

  els.btnImportCsv.addEventListener("click", () => {
    els.csvFileInput.value = "";
    els.csvFileInput.click();
  });

  els.csvFileInput.addEventListener("change", async () => {
    const file = els.csvFileInput.files?.[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const imported = parseWasteAuditCsv(text);
      state.streamTonsPerMonth = imported.streamTonsPerMonth;
      if (imported.contaminationPct !== null) {
        state.contaminationPct = imported.contaminationPct;
        els.contamRange.value = String(imported.contaminationPct);
        els.contamNum.value = String(imported.contaminationPct);
      }
      if (imported.moisturePct !== null) {
        state.moisturePct = imported.moisturePct;
        els.moistureRange.value = String(imported.moisturePct);
        els.moistureNum.value = String(imported.moisturePct);
      }
      syncStreamInputsFromState();
      renderAuditAndCombined();
      setStatus(
        `Imported ${imported.rowsParsed} stream rows from ${file.name}.`,
        "ok",
      );
    } catch (err) {
      setStatus(`CSV import rejected: ${err.message}`, "error");
    }
  });

  els.btnExportCsv.addEventListener("click", () => {
    if (!state.latestReport) {
      return;
    }
    const csv = exportDiversionReportCsv(state.latestReport);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sortgrid-diversion-report.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus("Exported diversion report CSV.", "ok");
  });
}

buildStreamTableRows();
initEvents();
renderAuditAndCombined();
renderOptimizer();
renderRoutes();
