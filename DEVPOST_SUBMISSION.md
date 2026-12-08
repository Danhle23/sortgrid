# SortGrid (Arbiter Hacks V1: Rethinking Waste)

**Author:** Lê Thành Danh (Solo Student Entry, Year 3 B.Sc. Electronics & Telecommunications, VNUHCM - University of Science)  
**Track:** Arbiter Hacks V1, Rethinking Waste  
**License:** MIT  

## The waste problem and how SortGrid measures impact

Campus and municipal diversion programs frequently fail on two fronts at once: single-stream bins collect wet or contaminated loads that Material Recovery Facilities downgrade or landfill with a $45/ton reject surcharge once contamination crosses roughly 12%, while collection trucks burn diesel on fixed daily loops visiting bins that are still half empty. SortGrid measures impact directly from audited material mass and haul distance rather than generic diversion guesses. For every stream, `evaluateSiteDiversion` applies moisture-loss coefficients and contamination yield curves before multiplying net recovered tonnage by EPA WARM v16 emissions factors (MTCO2e/year), commodity revenue, avoided landfill tipping fees, and separate composting ($38/ton) versus dry-MRF ($42/ton) economics. On the logistics side, `optimizeCollectionRoute` computes the static all-node milk-run baseline against fill-triggered, 2-Opt-refined trips using a 1.28x road tortuosity factor, `0.42 L/km` refuse truck diesel burn, and `2.68 kg CO2e/L` to quantify exact fuel and tailpipe savings per cycle.

## What SortGrid does

SortGrid combines three linked operational modules inside one client-side workspace:

1. **Stream audit and contamination ledger:** Facilities staff can load the five-zone 42.6 ton/month campus baseline, import an RFC-4180 waste audit CSV, or edit individual stream tonnages, moisture percentages, and contamination rates to inspect bale rejection risk and monthly net MRF economics live.
2. **Capital-constrained bin allocator:** Given a fixed upgrade budget ($500 to $15,000+), `optimizeBinAllocation` evaluates four physical interventions per zone (three-stream liquid pour-out stations, organics pre-drain caddies, compact OCC balers, and ultrasonic fill sensors) using marginal emissions and economic return per dollar plus 1-swap local search, while enforcing realistic physical bounds (minimum 2% contamination, maximum 98% capture) and honest payback reporting (`N/A` when operating gain is non-positive).
3. **Fill-triggered 2-Opt route planner:** Adjusting the fill threshold slider skips under-filled bins, partitions qualified stops into truck-capacity trips (surfacing a clear single-stop warning if a bin exceeds truck capacity), and renders an inline SVG comparison between the dashed static milk-run and the optimized 2-Opt path.

## How I built it

The domain engine (`engine.js`) is written as a pure, zero-dependency ES module so identical physics and optimization logic runs both in the browser UI (`app.js`, `index.html`) and under Node's built-in test runner (`tests/engine.test.mjs`). The interface uses semantic HTML, modular CSS custom properties in OKLCH (`tokens.css`, `base.css`, `styles.css`), tabular numerals for all engineering tables, and an inline SVG coordinate renderer with zero external charting libraries or backend dependencies.

## Verification and edge-case engineering

Every invariant in `engine.js` is covered by automated assertions in `tests/engine.test.mjs` and executed in GitHub Actions CI:
- Zero-mass inputs return `diversionRatePct: 0` cleanly with no `NaN`.
- Negative tonnages, non-finite values, or out-of-range percentages throw `RangeError`.
- The $45/ton bale rejection surcharge applies strictly to dry recyclables above the contamination threshold, excluding `food_organics` and `residual`.
- Lowering truck capacity below a single node's mass assigns that node to a dedicated `overCapacity: true` single-stop trip and surfaces an operator notice instead of crashing or hanging.
- CSV export emits a UTF-8 BOM (`\uFEFF`) and RFC-4180 escaping for reliable spreadsheet import.

## What is next

Next iterations will add multi-depot route clustering, historical weekly CSV diffing in browser storage, and direct ultrasonic fill-level ingestion over MQTT/LoRaWAN gateways for live campus bin telemetry.
