#!/usr/bin/env node
/**
 * DForge AI — Fast Node.js Route & Project Integrity Check (v3.0)
 * Runs in <1 second with zero external dependencies (no Playwright/Puppeteer).
 *
 * Usage:
 *   node scripts/qa-check.mjs
 *   BASE_URL=https://vercel.app node scripts/qa-check.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE_URL = process.env.BASE_URL || '';

// 1. Core Next.js App Router files to verify locally
const REQUIRED_PATHS = [
  'package.json',
  'app/layout.tsx',
  'app/page.tsx',
];

// 2. Public routes to verify if BASE_URL is provided
const ROUTES_TO_CHECK = [
  '/',
];

let passed = 0;
let failed = 0;

function logPass(msg) {
  passed++;
  console.log(`✅ PASS: ${msg}`);
}

function logFail(msg) {
  failed++;
  console.error(`❌ FAIL: ${msg}`);
}

console.log('--- DForge AI Fast QA Check ---\n');

// Local file & structure assertions
for (const relPath of REQUIRED_PATHS) {
  const fullPath = path.join(ROOT, relPath);
  if (fs.existsSync(fullPath)) {
    logPass(`Found ${relPath}`);
  } else {
    logFail(`Missing ${relPath}`);
  }
}

// Optional live/staging HTTP status check
if (BASE_URL) {
  console.log(`\nChecking live endpoints on ${BASE_URL}...`);
  for (const route of ROUTES_TO_CHECK) {
    const url = `${BASE_URL.replace(/\/$/, '')}${route}`;
    try {
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        logPass(`${route} returned HTTP ${res.status}`);
      } else {
        logFail(`${route} returned HTTP ${res.status}`);
      }
    } catch (err) {
      logFail(`${route} unreachable (${err.message})`);
    }
  }
} else {
  console.log('\nℹ️  Tip: Set BASE_URL=https://vercel.app to also verify live HTTP routes.');
}

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
