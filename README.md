[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/BeastOrange/black-friday-deal-finder-01-run-20261127/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/BeastOrange/black-friday-deal-finder-01-run-20261127/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealPulse — Real Black Friday & Cyber Week 2026 Deal Finder

DealPulse is a fast, responsive static deal finder for Black Friday and Cyber Week 2026. Every deal in the catalog is individually researched and verified against official retailer listings and vetted technology publications with honest deal verdict signals (`NEW LOW`, `STRONG DEAL`, `ROUTINE SALE`, `INFLATED`).

## Highlights & Statistics

- **Total Verified Deals**: 36 deals across 9 core categories (Tech, Audio, Gaming, TVs, Laptops, Smart Home, Home & Kitchen, Appliances, Beauty).
- **Price Verification Date**: 2026-11-27 (Beijing Time / CST).
- **Retailers Verified**: Amazon, Best Buy, Walmart, Target, Home Depot, Costco, B&H, Newegg, Sephora.
- **Honest Verdict Signals**: Each deal features a verdict tag along with direct evidence explaining whether it represents an all-time low price, a routine annual sale, a high-value discount, or an inflated list-price baseline.
- **Runtime Performance**: Zero external runtime network requests (no CDNs, no web fonts, no external image loading, vanilla ES modules and pure CSS).

## Running the Application Locally

Serve the `app/` directory with any standard static HTTP file server:

### Using Python:
```bash
python3 -m http.server 8080 --directory app
```
Then navigate to `http://localhost:8080` in your browser.

### Using Node:
```bash
npx serve app
```

## Packaging & Validation

To test dossier creation and package the output:
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
This copies `app/` and `screenshots/` into `out/` and validates the dossier using `vendor/makefun-frontend.ts`.
