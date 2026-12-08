# SortGrid

SortGrid is a browser-based waste diversion audit, capital allocation, and collection route planner built for the Arbiter Hacks V1 "Rethinking Waste" track.

Facilities teams rarely know how much clean recovery they lose to moisture and bale contamination until a Material Recovery Facility (MRF) rejects a load. SortGrid connects stream tonnage audits directly to EPA WARM v16 emissions factors, MRF processing and surcharge economics, budget-constrained bin upgrades, and fill-triggered dispatch routing in one zero-backend ES module.

## Capabilities

1. **Stream audit and contamination economics (`evaluateSiteDiversion`)**
   Models eight material streams (`aluminum`, `pet_hdpe`, `corrugated`, `mixed_paper`, `glass`, `food_organics`, `ewaste`, `residual`) with EPA WARM v16 avoided emissions factors. Dry recyclables apply moisture degradation and MRF processing fees ($42/ton default), plus a $45/ton bale rejection surcharge when contamination exceeds the 12% threshold. Source-separated organics apply composting fees ($38/ton) and bypass dry-recyclable reject penalties.

2. **Bin budget optimizer (`optimizeBinAllocation`)**
   Evaluates zone-level interventions (`liquid_station`, `organics_dehydrator`, `occ_baler`, `fill_sensor`) against marginal annual MTCO2e and net MRF operating value per dollar. Uses greedy selection followed by 1-swap local search under a hard capital cap, clamping post-intervention contamination (`>= 2%`) and capture (`<= 98%`) to physical bounds and reporting `N/A` when net operating gain is non-positive.

3. **Collection route planner (`optimizeCollectionRoute`)**
   Filters out bins below a configurable fill threshold, groups qualified loads into capacity-feasible trips (flagging single-stop over-capacity bins cleanly when truck capacity drops below an individual node load), and optimizes stop order from depot `(0, 0)` with Nearest-Neighbor construction and 2-Opt refinement (`1.28x` road factor).

4. **RFC-4180 CSV import and UTF-8 BOM export (`parseWasteAuditCsv`, `exportDiversionReportCsv`)**
   Imports monthly stream audit CSV files directly in the browser and exports per-stream recovery, residual, emissions, and MRF economics tables.

## Running locally

SortGrid runs as static ES modules in any modern browser over a local HTTP server, and includes a zero-dependency Node test suite.

```bash
# Run unit tests (Node 18+)
node --test tests/engine.test.mjs

# Serve the web application locally
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`.

## Repository layout

- `engine.js`: Pure ES module exporting `MATERIAL_STREAMS`, `INTERVENTION_CATALOG`, `BASELINE_ZONES`, `BASELINE_ROUTE_NODES`, `evaluateSiteDiversion`, `optimizeBinAllocation`, `optimizeCollectionRoute`, `parseWasteAuditCsv`, and `exportDiversionReportCsv`.
- `app.js`: DOM bindings, interactive paired controls, and SVG route diagram renderer.
- `index.html`, `tokens.css`, `base.css`, `styles.css`: Responsive UI layout and design tokens.
- `tests/engine.test.mjs`: Automated unit tests covering validation, edge cases, optimization bounds, routing, and CSV parsing.
- `.github/workflows/ci.yml`: Automated Node test runner on push and pull request.
