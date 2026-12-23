#!/usr/bin/env node
/**
 * Reports whether generated stubs differ from what their specifications produce.
 *
 * This script supports `AUTH-020` criterion 4 -- generated files are never
 * hand-edited. Per `AS-10`, it reports drift in the `Build and test services`
 * CI lane (not a merge-blocking required check on `main`). Review cannot tell a
 * regenerated file from an edited one, so the check regenerates and requires
 * the result to be identical to what is committed. Regenerating in place is
 * safe: generation is deterministic, and a developer who has hand-edited a
 * generated file wants it reverted anyway.
 *
 * Run it as `npm run lint:generated`, which regenerates first. This script only
 * inspects the result -- deliberately, because spawning `npm` from Node is
 * platform-specific (Node 24 on Windows refuses to `execFileSync` a `.cmd`), and
 * npm already chains commands portably.
 *
 * Scoped to the generated directories rather than the whole tree, so unrelated
 * work in progress does not fail the gate. Untracked files count as drift too --
 * a generator that starts emitting a new file must not slip through.
 */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const GENERATED = 'services/*/src/*/Generated/';

function isGeneratedPath(filePath) {
  return typeof filePath === 'string' && filePath.replace(/\\/g, '/').includes('/Generated/');
}

/**
 * Pure drift evaluator across modified tracked paths and untracked paths.
 */
export function findGeneratedDrift(modifiedPaths = [], untrackedPaths = []) {
  const seen = new Set();
  const drift = [];

  for (const path of [...modifiedPaths, ...untrackedPaths]) {
    if (!isGeneratedPath(path)) {
      continue;
    }
    const normalized = path.replace(/\\/g, '/');
    if (!seen.has(normalized)) {
      seen.add(normalized);
      drift.push(normalized);
    }
  }

  return {
    ok: drift.length === 0,
    drift,
  };
}

export function checkGenerated({ cwd = process.cwd(), execFn = execFileSync } = {}) {
  const gitNullDelimited = (...args) =>
    execFn('git', args, { cwd, encoding: 'utf8' })
      .split('\0')
      .filter(Boolean);

  // Two questions, two commands, and the choice of each matters.
  //
  // `git diff` for tracked files, NOT `git status`: only diff applies the
  // `.gitattributes` eol filter. NSwag writes CRLF on Windows and LF on the Linux
  // runner, so `git status` reports every regenerated file as modified on Windows
  // even when the content is identical -- a check that cries wolf locally is a
  // check that gets ignored.
  //
  // `ls-files --others` for untracked files, because a diff cannot see a file git
  // does not know about, and a generator that starts emitting a new one must not
  // slip through.
  //
  // Filtered in JS rather than by a git pathspec: a glob pathspec must match the
  // whole path, so `services/*/src/*/Generated` matches the directory and none of
  // the files inside it -- and the symptom is a check that silently passes.
  const modified = gitNullDelimited('diff', '--name-only', '-z', '--', 'services');
  const untracked = gitNullDelimited('ls-files', '--others', '--exclude-standard', '-z', '--', 'services');

  return findGeneratedDrift(modified, untracked);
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
  let result;
  try {
    result = checkGenerated();
  } catch (error) {
    console.error(`${GENERATED}: FAILED -- could not inspect git working tree: ${error.message}`);
    process.exit(1);
  }

  if (!result.ok) {
    console.error(
      `${GENERATED}: FAILED -- generated stubs differ from their specifications.\n\n` +
        result.drift.map((file) => `  [drift] ${file}`).join('\n') +
        '\n\n' +
        'Generated files are never hand-edited (AUTH-020 criterion 4). If the stub is wrong, the contract ' +
        'is wrong: fix the specification and run `npm run generate`.',
    );
    process.exit(1);
  }

  console.log(`${GENERATED}: in step with the specifications.`);
}
