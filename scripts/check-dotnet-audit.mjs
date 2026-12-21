#!/usr/bin/env node
/**
 * Fail-closed .NET NuGet vulnerability audit for AuthSeparation.sln.
 *
 * `dotnet list <sln> package --vulnerable --include-transitive` exits 0 even
 * when vulnerable packages are reported. This wrapper requests structured JSON
 * output, asserts that every expected project in the solution was audited, and
 * exits non-zero on invalid JSON, missing projects, restore/audit errors, or
 * any reported top-level or transitive vulnerability.
 *
 * Usage:
 *   node scripts/check-dotnet-audit.mjs [--solution <path>] [--report <path>]
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_SOLUTION = 'AuthSeparation.sln';

export const EXPECTED_PROJECTS = Object.freeze([
  'AuthSeparation.AuthN',
  'AuthSeparation.AuthN.Tests',
  'AuthSeparation.AuthZ',
  'AuthSeparation.AuthZ.Tests',
  'AuthSeparation.Testing',
  'AuthSeparation.UserInfo',
  'AuthSeparation.UserInfo.Tests',
]);

function projectNameFromPath(projectPath) {
  if (typeof projectPath !== 'string' || projectPath.trim() === '') {
    return '';
  }
  const normalized = projectPath.replace(/\\/g, '/');
  const fileName = normalized.slice(normalized.lastIndexOf('/') + 1);
  return fileName.replace(/\.csproj$/i, '');
}

function collectProblemErrors(problems, scope, errors) {
  if (!Array.isArray(problems)) {
    return;
  }
  for (const problem of problems) {
    const level = typeof problem?.level === 'string' ? problem.level.toLowerCase() : '';
    const text = typeof problem?.text === 'string' ? problem.text.trim() : String(problem ?? '');
    if (level === 'error' || /no assets file|restore/i.test(text)) {
      errors.push(`${scope}: dotnet audit reported ${level || 'problem'}: ${text}`);
    }
  }
}

/**
 * Evaluates raw JSON output from `dotnet list ... package --vulnerable --include-transitive --format json`.
 * Always fails closed when input is malformed, incomplete, or reports vulnerabilities.
 */
export function evaluateDotnetAuditReport(rawJson, expectedProjects = EXPECTED_PROJECTS) {
  const errors = [];
  const vulnerabilities = [];
  const checkedProjects = [];

  if (typeof rawJson !== 'string' || rawJson.trim() === '') {
    return {
      ok: false,
      checkedProjects,
      vulnerabilities,
      errors: ['dotnet audit output was empty; refusing to assume zero vulnerabilities.'],
    };
  }

  let report;
  try {
    report = JSON.parse(rawJson);
  } catch (error) {
    return {
      ok: false,
      checkedProjects,
      vulnerabilities,
      errors: [`dotnet audit output is not valid JSON: ${error.message}`],
    };
  }

  if (!report || typeof report !== 'object' || !Array.isArray(report.projects)) {
    return {
      ok: false,
      checkedProjects,
      vulnerabilities,
      errors: ['dotnet audit JSON is missing a valid `projects` array.'],
    };
  }

  collectProblemErrors(report.problems, 'solution', errors);

  const seen = new Set();
  for (const project of report.projects) {
    const name = projectNameFromPath(project?.path);
    if (!name) {
      errors.push('Encountered a project entry with a missing or invalid `path`.');
      continue;
    }
    seen.add(name);
    checkedProjects.push(name);
    collectProblemErrors(project.problems, name, errors);

    const frameworks = Array.isArray(project.frameworks) ? project.frameworks : [];
    for (const fw of frameworks) {
      const framework = fw?.framework ?? 'unknown';
      const buckets = [
        ['top-level', fw?.topLevelPackages],
        ['transitive', fw?.transitivePackages],
      ];
      for (const [scope, packages] of buckets) {
        if (!Array.isArray(packages)) {
          continue;
        }
        for (const pkg of packages) {
          const vulns = Array.isArray(pkg?.vulnerabilities) ? pkg.vulnerabilities : [];
          for (const vuln of vulns) {
            vulnerabilities.push({
              project: name,
              framework,
              scope,
              id: pkg?.id ?? 'unknown',
              resolvedVersion: pkg?.resolvedVersion ?? 'unknown',
              severity: vuln?.severity ?? 'Unknown',
              advisoryUrl: vuln?.advisoryurl ?? vuln?.advisoryUrl ?? '',
            });
          }
        }
      }
    }
  }

  for (const expected of expectedProjects) {
    if (!seen.has(expected)) {
      errors.push(`Expected project '${expected}' was missing from the dotnet vulnerability report.`);
    }
  }

  return {
    ok: errors.length === 0 && vulnerabilities.length === 0,
    checkedProjects: checkedProjects.sort(),
    vulnerabilities,
    errors,
  };
}

function parseArgs(argv) {
  let solution = DEFAULT_SOLUTION;
  let reportPath = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--solution') {
      solution = argv[++i];
      if (!solution) {
        throw new Error('--solution requires a path argument.');
      }
    } else if (arg === '--report') {
      reportPath = argv[++i];
      if (!reportPath) {
        throw new Error('--report requires a file path argument.');
      }
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { solution, reportPath };
}

export function runDotnetAudit({
  solution = DEFAULT_SOLUTION,
  reportPath = null,
  expectedProjects = EXPECTED_PROJECTS,
  execFn = spawnSync,
} = {}) {
  const result = execFn(
    'dotnet',
    ['list', solution, 'package', '--vulnerable', '--include-transitive', '--format', 'json'],
    { encoding: 'utf8' },
  );

  const rawStdout = typeof result?.stdout === 'string' ? result.stdout : '';
  const rawStderr = typeof result?.stderr === 'string' ? result.stderr.trim() : '';

  if (reportPath && rawStdout.trim() !== '') {
    mkdirSync(dirname(resolve(reportPath)), { recursive: true });
    writeFileSync(reportPath, rawStdout, 'utf8');
  }

  if (result?.error) {
    return {
      ok: false,
      checkedProjects: [],
      vulnerabilities: [],
      errors: [`Failed to execute dotnet CLI: ${result.error.message}`],
    };
  }

  if (result?.status !== 0) {
    return {
      ok: false,
      checkedProjects: [],
      vulnerabilities: [],
      errors: [
        `dotnet list exited with status ${result?.status ?? 'unknown'}` +
          (rawStderr ? `: ${rawStderr}` : '.'),
      ],
    };
  }

  return evaluateDotnetAuditReport(rawStdout, expectedProjects);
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
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`dotnet audit: FAILED -- ${error.message}`);
    process.exit(1);
  }

  const verdict = runDotnetAudit(options);

  for (const err of verdict.errors) {
    console.error(`  [error] ${err}`);
  }
  for (const v of verdict.vulnerabilities) {
    const suffix = v.advisoryUrl ? ` (${v.advisoryUrl})` : '';
    console.error(
      `  [vuln] ${v.project} [${v.framework}, ${v.scope}] ${v.id}@${v.resolvedVersion} -- ${v.severity}${suffix}`,
    );
  }

  if (!verdict.ok) {
    console.error(
      `\ndotnet audit: FAILED -- ${verdict.errors.length} error(s), ` +
        `${verdict.vulnerabilities.length} vulnerability(ies).`,
    );
    process.exit(1);
  }

  console.log(
    `dotnet audit: no vulnerable packages -- ${verdict.checkedProjects.length} project(s) verified clean.`,
  );
}
