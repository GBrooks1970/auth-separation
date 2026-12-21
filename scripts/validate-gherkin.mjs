#!/usr/bin/env node
/**
 * Parses the acceptance criteria with the real Cucumber Gherkin parser.
 *
 * The feature files are validated for grammar and scenario count here, not
 * executed against running services (`AS-10`): `AUTH-070` (which would stand up
 * an executable runner) is parked under `ADR-0005`. Parsing them in the gate
 * catches malformed scenarios and accidental drops immediately.
 *
 * These were one file with seven bundled `Feature:` blocks, which no
 * Cucumber-family runner could execute (`AS-05`). Now that they are split, this
 * validator enforces the rule that made the split necessary: exactly one Feature
 * per file. A regression back to a bundled file fails the gate.
 */
import { realpathSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from '@cucumber/gherkin';
import { IdGenerator } from '@cucumber/messages';

export const DEFAULT_DIR = 'features';
export const EXPECTED_SCENARIOS = 21; // the count carried over from the pre-split file

/**
 * Counts `Feature:` declarations outside Gherkin DocStrings (`"""` or ```` ``` ````),
 * accepting optional leading whitespace.
 */
export function countFeatureDeclarations(source) {
  let count = 0;
  let activeFence = null;

  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trimStart();
    if (activeFence === null) {
      if (trimmed.startsWith('"""')) {
        activeFence = '"""';
        continue;
      }
      if (trimmed.startsWith('```')) {
        activeFence = '```';
        continue;
      }
      if (/^\s*Feature:/.test(line)) {
        count += 1;
      }
    } else if (trimmed.startsWith(activeFence)) {
      activeFence = null;
    }
  }

  return count;
}

/**
 * Counts scenarios declared directly under a Feature and nested inside any `Rule:` blocks.
 */
export function countScenariosInFeature(feature) {
  let count = 0;
  for (const child of feature?.children ?? []) {
    if (child.scenario) {
      count += 1;
    } else if (child.rule) {
      for (const ruleChild of child.rule.children ?? []) {
        if (ruleChild.scenario) {
          count += 1;
        }
      }
    }
  }
  return count;
}

export async function validateGherkinDirectory(
  dir = DEFAULT_DIR,
  { expectedScenarios = EXPECTED_SCENARIOS } = {},
) {
  const errors = [];
  const fileSummaries = [];

  let entries;
  try {
    entries = await readdir(dir);
  } catch (error) {
    return {
      ok: false,
      dir,
      files: fileSummaries,
      scenarios: 0,
      errors: [`${dir}/: FAILED -- could not read directory: ${error.message}`],
    };
  }

  const files = entries.filter((f) => f.endsWith('.feature')).sort();
  if (files.length === 0) {
    return {
      ok: false,
      dir,
      files: fileSummaries,
      scenarios: 0,
      errors: [`${dir}/: FAILED -- no .feature files found.`],
    };
  }

  const parser = new Parser(new AstBuilder(IdGenerator.uuid()), new GherkinClassicTokenMatcher());
  let scenarios = 0;

  for (const file of files) {
    const filePath = join(dir, file);
    const source = await readFile(filePath, 'utf8');

    // One Feature per file is the Gherkin grammar's rule, but the parser reports a
    // second `Feature:` as a generic syntax error. Counting first (outside DocStrings)
    // gives a message that names the actual problem.
    const declared = countFeatureDeclarations(source);
    if (declared !== 1) {
      errors.push(`${filePath} -- declares ${declared} Feature blocks; exactly one is allowed.`);
      continue;
    }

    let document;
    try {
      document = parser.parse(source);
    } catch (error) {
      errors.push(`${filePath} -- ${error.message}`);
      continue;
    }

    const count = countScenariosInFeature(document.feature);
    if (count === 0) {
      errors.push(`${filePath} -- parsed cleanly but declares no scenarios.`);
      continue;
    }

    scenarios += count;
    fileSummaries.push({
      path: filePath,
      name: document.feature.name,
      scenarios: count,
    });
  }

  if (errors.length === 0 && expectedScenarios !== null && scenarios !== expectedScenarios) {
    errors.push(
      `${dir}/: expected ${expectedScenarios} scenarios, found ${scenarios}. ` +
        'If this change is intentional, update EXPECTED_SCENARIOS and say why in the commit.',
    );
  }

  return {
    ok: errors.length === 0,
    dir,
    files: fileSummaries,
    scenarios,
    errors,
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
  const result = await validateGherkinDirectory();

  for (const summary of result.files) {
    console.log(`  ${summary.path} -- "${summary.name}" (${summary.scenarios} scenario(s))`);
  }
  for (const error of result.errors) {
    console.error(`  [error] ${error}`);
  }

  if (!result.ok) {
    console.error(`\n${result.dir}/: FAILED -- see errors above.`);
    process.exit(1);
  }

  console.log(
    `${result.dir}/: valid Gherkin -- ${result.scenarios} scenario(s) across ${result.files.length} file(s).`,
  );
}
