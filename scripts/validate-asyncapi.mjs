#!/usr/bin/env node
/**
 * Validates the AsyncAPI event contract.
 *
 * The events file is the only sanctioned cross-service channel in this
 * architecture, so a structural break here is a break in every service at once.
 * Errors fail the gate; warnings and below are reported and tolerated, matching
 * how `redocly lint` treats the OpenAPI files.
 */
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Parser } from '@asyncapi/parser';

export const DEFAULT_SPEC = 'specs/auth-separation_events_v1.yaml';

// Spectral severities: 0 = error, 1 = warning, 2 = information, 3 = hint.
const SEVERITY = ['error', 'warning', 'info', 'hint'];

export async function validateAsyncApi(specPath = DEFAULT_SPEC) {
  let source;
  try {
    source = await readFile(specPath, 'utf8');
  } catch (error) {
    return {
      ok: false,
      specPath,
      version: null,
      channels: 0,
      operations: 0,
      errors: [{ severity: 0, message: `Could not read specification: ${error.message}` }],
      warnings: [],
    };
  }

  let parsed;
  try {
    parsed = await new Parser().parse(source);
  } catch (error) {
    return {
      ok: false,
      specPath,
      version: null,
      channels: 0,
      operations: 0,
      errors: [{ severity: 0, message: `Parser threw unexpectedly: ${error.message}` }],
      warnings: [],
    };
  }

  const { document, diagnostics = [] } = parsed;
  const errors = diagnostics.filter((d) => d.severity === 0);
  const warnings = diagnostics.filter((d) => d.severity === 1);

  if (errors.length > 0 || document === undefined) {
    const normalizedErrors =
      errors.length > 0
        ? errors
        : [{ severity: 0, message: 'Parser returned no AsyncAPI document.' }];
    return {
      ok: false,
      specPath,
      version: null,
      channels: 0,
      operations: 0,
      errors: normalizedErrors,
      warnings,
    };
  }

  const channels = document.channels().all().length;
  const operations = document.operations().all().length;
  const structuralErrors = [];
  if (channels === 0) {
    structuralErrors.push({ severity: 0, message: 'AsyncAPI contract declares zero channels.' });
  }
  if (operations === 0) {
    structuralErrors.push({ severity: 0, message: 'AsyncAPI contract declares zero operations.' });
  }

  return {
    ok: structuralErrors.length === 0,
    specPath,
    version: document.version(),
    channels,
    operations,
    errors: structuralErrors,
    warnings,
  };
}

function isMainModule(metaUrl) {
  if (!process.argv[1]) {
    return false;
  }
  try {
    return pathToFileURL(realpathSync(process.argv[1])).href === metaUrl;
  } catch {
    return pathToFileURL(resolve(process.argv[1])).href === metaUrl;
  }
}

if (isMainModule(import.meta.url)) {
  const result = await validateAsyncApi();

  for (const d of [...result.errors, ...result.warnings]) {
    const line = d.range?.start?.line;
    const at = line === undefined ? result.specPath : `${result.specPath}:${line + 1}`;
    console.log(`  [${SEVERITY[d.severity] ?? 'error'}] ${at} -- ${d.message}`);
  }

  if (!result.ok) {
    console.error(`\n${result.specPath}: FAILED -- ${result.errors.length} error(s).`);
    process.exit(1);
  }

  console.log(
    `${result.specPath}: valid AsyncAPI ${result.version} -- ` +
      `${result.channels} channel(s), ${result.operations} operation(s), ${result.warnings.length} warning(s).`,
  );
}
