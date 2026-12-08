# Project 95 — Marcelo DarkMatter V2

## Dashboard
Serve the repository over HTTP (e.g. `python -m http.server 8000`, then open http://localhost:8000). Direct file opening may block JSON requests. GitHub Pages should deploy main from / (root). The dashboard loads `./data/results.json`, validates it, checks for updates every 60 seconds while visible, and retains the last valid data after a failed refresh. It does not run research in the browser.

## Reproduce and publish results
Requires Node.js 18+; no npm dependencies.

1. Obtain MassModels_Lelli2016c.mrt from https://zenodo.org/records/16284118 or https://astroweb.cwru.edu/SPARC/.
2. Run `node full_benchmark.cjs MassModels_Lelli2016c.mrt data/results.json fe6188538c3f5504f70f486ff6b4d29c`. The engine normalizes line endings to CRLF before checksum verification and rejects empty or ineligible inputs.
3. Run `node test_dashboard.cjs`. Inspect the results, commit the generated JSON to the deployment branch, and verify Pages. Scheduled research must explicitly regenerate and commit this file to update the dashboard.

The current snapshot uses a mirror verified against the archive MD5 and contains 175 loaded galaxies, 3,391 observations, 165 evaluated galaxies and 10 exclusions (fewer than six valid observations). The JSON includes provenance, model parameters, observations, scores and exclusions. Scores CSV is generated from loaded data. Prior research logs remain intact.

## Method and limitations
Fixed stellar M/L 0.5 disk and 0.7 bulge; simple MOND a0=1.2e-10 m/s². Halo fits use weighted least squares on training data with finite bounds. Interleaved holds out every third point; outer holds out the outermost floor(n/3). All four models use the same test observations. Pooled RMSE weights test observations; median galaxy RMSE is also available. Fit-boundary warnings are reported. This is exploratory AI-assisted analysis, not an independent scientific validation or dark matter discovery. Quality and inclination cuts, distance and stellar M/L uncertainty, velocity covariance, optimizer sensitivity and external scientific review remain outstanding.

SPARC: Lelli, McGaugh & Schombert (2016), AJ 152, 157, https://doi.org/10.3847/0004-6256/152/6/157. Data archive https://doi.org/10.5281/zenodo.16284118 (CC BY 4.0); data adapted into compact JSON and model results. Original project source https://astroweb.cwru.edu/SPARC/.

## Daily reports
The Daily Report navigation link opens `daily-report.html`. It groups committed `research_logs/YYYY-MM-DD-description.json` files on main by their recorded filename date (not a timezone conversion). The six initial findings have curated summaries; future dated logs appear automatically in the public GitHub directory listing, with expandable results and original file links. The listing is checked on open, manually, and every five minutes while visible. If GitHub is unavailable or rate-limited, the last loaded listing (or bundled initial six logs) remains visible with a stale-data warning. New research must still be performed and committed by the research process; the report does not schedule research or invent entries for missing days. For new logs, include summary/findings and limitations fields where possible. GitHub directory listings have a 1,000-entry limit; migrate to a paginated archive before reaching it.
