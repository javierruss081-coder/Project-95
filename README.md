# Project 95 — Marcelo DarkMatter V2

## GitHub Pages
Create a separate repository named `project-95`, upload the extracted contents of this ZIP (not the ZIP itself), then choose Settings → Pages → Deploy from a branch → main → / (root). Public repositories support Pages on GitHub Free; review repository visibility before publishing. Open `index.html` locally for the dashboard. The dashboard displays precomputed sample results; new fits require Python.

# Project 95 — Marcelo DarkMatter V2 (research engine)

Reproducible exploratory galaxy rotation curve benchmark. This release adds two held-out prediction splits, four baseline models and CSV/JSON outputs. It does not establish a discovery or constitute a full cosmological test. The supplied V1 sample (3 galaxies, 37 rows) was recovered from the original HTML; source authenticity has not been independently checked.

## Run (Python 3.10+)

```sh
python -m pip install -r requirements.txt
python research.py v1_sample.json --out sample_results
```

Full dataset: obtain **Rotmod_LTG.zip** from the SPARC project (https://astroweb.cwru.edu/SPARC/) or the Zenodo archive (https://zenodo.org/records/16284118). The latter lists MD5 `e4c8b92766026770ed35e5889064e12b` for its copy. Keep the original ZIP unchanged and check its checksum against the chosen source. Then run:

```sh
python research.py Rotmod_LTG.zip --out full_results
```

The full dataset transfer failed in the development environment; the full analysis has not run. ZIP import was tested with an archive constructed from the existing sample, not the authentic full archive. Review any exclusions, warnings and loaded galaxy count before interpreting output. Outputs include per-galaxy test scores, per-point predictions/residuals, aggregate RMSE and a provenance manifest. If using the sample archive, do not mistake it for the original SPARC dataset.

## Method

Use measured radius, velocity and velocity uncertainty, plus signed gas/disk/bulge component contributions. Fix disk mass-to-light ratio at 0.5 and bulge at 0.7. Simple MOND uses a0=1.2e-10 m/s². Both halo models fit two positive parameters on training rows only using weighted least squares with multiple starts and finite bounds; flag convergence or boundary issues. Interleaved split withholds every third radial observation. Outer split withholds the outermost floor(n/3) points. These are deterministic within-galaxy tests, not independent galaxy-level validation. Negative combined baryonic squared speed is clipped to zero for the baryon-only and simple MOND baseline. Pooled RMSE weights galaxies by their number of test rows; median galaxy RMSE is also reported. Neither velocity error correlations nor distance/inclination/stellar M/L uncertainties are modeled; quality flags are not yet imported. Parameter flexibility differs between models. These choices must be reviewed before a scientific claim. Next: authenticate dataset, add quality cuts and sensitivity checks, preregister galaxy-level hypothesis tests, then obtain independent review.

Source: Lelli, McGaugh & Schombert (2016), *SPARC: Mass Models for 175 Disk Galaxies with Spitzer Photometry and Accurate Rotation Curves*, AJ 152, 157. https://doi.org/10.3847/0004-6256/152/6/157
