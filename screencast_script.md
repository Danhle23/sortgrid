# SortGrid Screencast Script (2:25)

Format: Screen capture with captions and synthesized voiceover (no face on camera, no live microphone speech).

## 0:00 - 0:25 | Opening and campus baseline

On screen: Open `sortgrid/index.html` in Chrome at 1440x900 showing the top bar, the four KPI cards, and the eight-stream audit table loaded with the 42.6 tons/month campus baseline.

Narration: Most campus recycling programs track total bin weight, not what actually survives sorting at the Material Recovery Facility. SortGrid connects waste stream physics, capital bin upgrades, and fill-triggered truck routing inside one browser tool. Out of the box, it loads a five-zone, 42.6 ton per month baseline at 14.5% contamination and 19% moisture.

## 0:25 - 0:55 | Contamination penalty and CSV import

On screen: Drag the Contamination slider from 14.5% down to 8.5%. Watch Bale rejection risk switch from High to Low and Net monthly MRF economics rise from $4,789 to $6,887 as the $1,279 monthly reject surcharge disappears. Next, click Import CSV, select a four-stream audit CSV file, and show the status banner updating with the imported row count.

Narration: Notice what happens when contamination crosses the 12% MRF threshold. Dry recyclables take a $45 per ton reject surcharge while cardboard and mixed paper lose recovery yield to moisture. Dropping contamination to 8.5% clears both the 12% surcharge and the 9% elevated-risk warning band, lifting net monthly economics from $4,789 to $6,887 while source-separated organics remain isolated under a $38 per ton composting fee. Teams can also import their own audit spreadsheets using the built-in RFC-4180 CSV parser.

## 0:55 - 1:35 | Budget-constrained bin optimizer

On screen: Scroll smoothly to the Bin budget optimizer section. Move the Capital budget slider from $1,500 up to $4,500 and then $8,000. Point the cursor over the zone table showing selected upgrades, before-and-after diversion percentages, and simple payback in months.

Narration: When facilities teams have limited capital, guessing where to place new bins wastes budget. The optimizer scores four physical interventions per zone, including liquid pour-out stations, organics pre-drains, compact cardboard balers, and ultrasonic fill sensors, by marginal annual emissions reduction and net operating return per dollar. A greedy pass plus 1-swap local search selects the strongest upgrade mix within the budget cap while keeping post-upgrade contamination and capture inside realistic physical bounds.

## 1:35 - 2:10 | Fill-triggered 2-Opt route planner

On screen: Scroll to the Collection route planner. Adjust the Fill threshold slider from 65% to 75% and watch the SVG route diagram redraw the rust 2-Opt path against the dashed static milk-run, skipping under-threshold bins. Then lower Truck capacity from 1,200 kg to 350 kg to reveal the over-capacity dispatch notice and dedicated single-stop trips in the dispatch table.

Narration: On the collection side, SortGrid replaces daily all-bin milk-runs with fill-triggered dispatch. Only bins at or above the fill threshold enter Nearest-Neighbor and 2-Opt route refinement, cutting haul distance, diesel burn, and tailpipe emissions. If truck capacity drops below a single bin's load, the planner isolates that stop on a dedicated trip and flags it clearly for the dispatcher.

## 2:10 - 2:25 | Automated verification and CSV export

On screen: Click Export CSV to download `sortgrid-diversion-report.csv`, then switch to the terminal running `node --test tests/engine.test.mjs` showing all 8 unit tests passing.

Narration: Finally, SortGrid exports a UTF-8 BOM report for spreadsheet review, and every formula in the underlying ES module is verified by automated Node unit tests. Thank you for watching.
