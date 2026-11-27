/**
 * DealPulse — Black Friday Deal Finder 2026 Entry Packaging Script
 * Node 22+ standard library only.
 * Copies app/ and screenshots/ to destination output folder and builds dossier.json.
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Ensure output directories exist
mkdirSync(outputDir, { recursive: true });

// Copy static application assets
const appSource = join(rootDir, 'app');
const appTarget = join(outputDir, 'app');
cpSync(appSource, appTarget, { recursive: true });

// Copy captured screenshots if present
const screenshotsSource = join(rootDir, 'screenshots');
const screenshotsTarget = join(outputDir, 'screenshots');
mkdirSync(screenshotsTarget, { recursive: true });
if (existsSync(screenshotsSource)) {
  cpSync(screenshotsSource, screenshotsTarget, { recursive: true });
}

// Generate canonical dossier.json conforming to makefun gate caps
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144,
  },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const dossierData = buildDossier(outputDir, dossierOptions);
writeFileSync(join(outputDir, 'dossier.json'), dossierData);

console.log(`Dossier successfully generated at: ${join(outputDir, 'dossier.json')}`);
