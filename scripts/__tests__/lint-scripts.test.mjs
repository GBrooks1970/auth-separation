import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import {
  EXPECTED_PROJECTS,
  evaluateDotnetAuditReport,
  runDotnetAudit,
} from '../check-dotnet-audit.mjs';
import { findGeneratedDrift } from '../check-generated.mjs';
import { generateStubImplSource } from '../generate-stub-impl.mjs';
import { validateAsyncApi } from '../validate-asyncapi.mjs';
import {
  countFeatureDeclarations,
  validateGherkinDirectory,
} from '../validate-gherkin.mjs';
import { validateKanbanContent } from '../validate-kanban-content.mjs';
import { scanFiles, validateSecrets } from '../validate-secrets.mjs';

const REPO_ROOT = resolve(import.meta.dirname, '..', '..');

function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'auth-separation-lint-test-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function withTempDirAsync(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'auth-separation-lint-test-'));
  try {
    return await fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function makeCleanDotnetReport(projects = EXPECTED_PROJECTS) {
  return JSON.stringify({
    version: 1,
    parameters: '--vulnerable --include-transitive',
    projects: projects.map((name) => ({
      path: `services/${name}/${name}.csproj`,
    })),
  });
}

describe('Control 1 (D6): check-dotnet-audit.mjs', () => {
  it('fails closed on empty or malformed JSON', () => {
    const empty = evaluateDotnetAuditReport('');
    assert.equal(empty.ok, false);
    assert.match(empty.errors[0], /empty/i);

    const malformed = evaluateDotnetAuditReport('{not-json');
    assert.equal(malformed.ok, false);
    assert.match(malformed.errors[0], /not valid JSON/i);

    const missingProjectsKey = evaluateDotnetAuditReport(JSON.stringify({ version: 1 }));
    assert.equal(missingProjectsKey.ok, false);
    assert.match(missingProjectsKey.errors[0], /projects/i);
  });

  it('fails closed when any of the 7 expected projects is missing', () => {
    const partial = EXPECTED_PROJECTS.filter((p) => p !== 'AuthSeparation.UserInfo.Tests');
    const verdict = evaluateDotnetAuditReport(makeCleanDotnetReport(partial));
    assert.equal(verdict.ok, false);
    assert.ok(verdict.errors.some((e) => e.includes('AuthSeparation.UserInfo.Tests')));
  });

  it('fails closed when a vulnerable transitive NuGet package is reported', () => {
    const report = {
      version: 1,
      parameters: '--vulnerable --include-transitive',
      projects: EXPECTED_PROJECTS.map((name) =>
        name === 'AuthSeparation.AuthZ'
          ? {
              path: `services/authz/src/${name}/${name}.csproj`,
              frameworks: [
                {
                  framework: 'net9.0',
                  topLevelPackages: [],
                  transitivePackages: [
                    {
                      id: 'Example.Vulnerable.Package',
                      resolvedVersion: '1.2.3',
                      vulnerabilities: [
                        {
                          severity: 'High',
                          advisoryurl: 'https://github.com/advisories/GHSA-0000-0000-0000',
                        },
                      ],
                    },
                  ],
                },
              ],
            }
          : { path: `services/${name}/${name}.csproj` },
      ),
    };

    const verdict = evaluateDotnetAuditReport(JSON.stringify(report));
    assert.equal(verdict.ok, false);
    assert.equal(verdict.vulnerabilities.length, 1);
    assert.equal(verdict.vulnerabilities[0].project, 'AuthSeparation.AuthZ');
    assert.equal(verdict.vulnerabilities[0].scope, 'transitive');
    assert.equal(verdict.vulnerabilities[0].id, 'Example.Vulnerable.Package');
  });

  it('fails closed on non-zero dotnet exit status and error-level restore problems', () => {
    const badExit = runDotnetAudit({
      execFn: () => ({ status: 1, stdout: '', stderr: 'restore failed' }),
    });
    assert.equal(badExit.ok, false);
    assert.match(badExit.errors[0], /exited with status 1/i);

    const problemReport = JSON.stringify({
      version: 1,
      problems: [{ level: 'error', text: 'No assets file was found. Run dotnet restore.' }],
      projects: EXPECTED_PROJECTS.map((name) => ({ path: `${name}.csproj` })),
    });
    const problemVerdict = evaluateDotnetAuditReport(problemReport);
    assert.equal(problemVerdict.ok, false);
    assert.ok(problemVerdict.errors.some((e) => /assets file/i.test(e)));
  });

  it('passes when all 7 expected projects report zero vulnerabilities', () => {
    const verdict = evaluateDotnetAuditReport(makeCleanDotnetReport());
    assert.equal(verdict.ok, true);
    assert.equal(verdict.checkedProjects.length, 7);
    assert.equal(verdict.vulnerabilities.length, 0);
    assert.equal(verdict.errors.length, 0);
  });
});

describe('Control 2 (AS-C1): validate-secrets.mjs', () => {
  // Construct test fixtures dynamically so this test file never carries literal
  // secret shapes that would trip repo scanners or push protection.
  const encryptedPemHeader = ['-----BEGIN ', 'ENCRYPTED PRIVATE KEY-----'].join('');
  const awsAccessKey = ['AKIA', '0123456789ABCDEF'].join('');

  it('detects ENCRYPTED PRIVATE KEY blocks, AWS access keys, and committed .env files', () => {
    withTempDir((dir) => {
      writeFileSync(join(dir, 'key.pem'), `${encryptedPemHeader}\nMIIF...\n`);
      writeFileSync(join(dir, 'aws.txt'), `key=${awsAccessKey}\n`);
      writeFileSync(join(dir, '.env'), 'PORT=8080\n');
      writeFileSync(join(dir, '.env.example'), 'PORT=8080\n');

      const result = scanFiles(['key.pem', 'aws.txt', '.env', '.env.example'], { cwd: dir });
      assert.equal(result.ok, false);
      assert.ok(result.findings.some((f) => f.file === 'key.pem' && f.rule === 'private-key'));
      assert.ok(result.findings.some((f) => f.file === 'aws.txt' && f.rule === 'aws-access-key'));
      assert.ok(result.findings.some((f) => f.file === '.env' && f.rule === 'env-file'));
      assert.equal(
        result.findings.some((f) => f.file === '.env.example'),
        false,
        '.env.example should remain allowed',
      );
    });
  });

  it('fails closed on unreadable or missing tracked paths instead of skipping silently', () => {
    withTempDir((dir) => {
      const result = scanFiles(['missing-tracked-file.txt'], { cwd: dir });
      assert.equal(result.ok, false);
      assert.equal(result.findings.length, 1);
      assert.equal(result.findings[0].file, 'missing-tracked-file.txt');
      assert.equal(result.findings[0].rule, 'unreadable');
    });
  });

  it('handles filenames with spaces via git ls-files -z and flags planted secrets', () => {
    withTempDir((dir) => {
      const spacedFile = 'config with spaces.txt';
      writeFileSync(join(dir, spacedFile), `secret=${awsAccessKey}\n`);
      execFileSync('git', ['init', '-q'], { cwd: dir });
      execFileSync('git', ['add', spacedFile], { cwd: dir });

      const result = validateSecrets({ cwd: dir });
      assert.equal(result.ok, false);
      assert.ok(
        result.findings.some((f) => f.file === spacedFile && f.rule === 'aws-access-key'),
        `expected finding on '${spacedFile}', got: ${JSON.stringify(result.findings)}`,
      );
    });
  });

  it('passes cleanly on benign tracked files', () => {
    withTempDir((dir) => {
      writeFileSync(join(dir, 'notes.md'), 'The AuthN service handles passwords and tokens.\n');
      const result = scanFiles(['notes.md'], { cwd: dir });
      assert.equal(result.ok, true);
      assert.equal(result.findings.length, 0);
    });
  });
});

describe('Control 3 (AS-C1): validate-gherkin.mjs', () => {
  it('fails on malformed Gherkin syntax, bundled Feature blocks, wrong scenario count, and empty directory', async () => {
    await withTempDirAsync(async (dir) => {
      // (d) zero .feature files
      const emptyResult = await validateGherkinDirectory(dir, { expectedScenarios: 1 });
      assert.equal(emptyResult.ok, false);
      assert.match(emptyResult.errors[0], /no \.feature files/i);

      // (a) malformed syntax
      const badDir = join(dir, 'bad-syntax');
      mkdirSync(badDir);
      writeFileSync(join(badDir, 'broken.feature'), 'Feature: Broken\n  NotAKeyword: nope\n');
      const syntaxResult = await validateGherkinDirectory(badDir, { expectedScenarios: 1 });
      assert.equal(syntaxResult.ok, false);

      // (b) two Feature blocks in one file
      const bundledDir = join(dir, 'bundled');
      mkdirSync(bundledDir);
      writeFileSync(
        join(bundledDir, 'bundled.feature'),
        'Feature: One\n  Scenario: S1\n    Given a\nFeature: Two\n  Scenario: S2\n    Given b\n',
      );
      const bundledResult = await validateGherkinDirectory(bundledDir, { expectedScenarios: 2 });
      assert.equal(bundledResult.ok, false);
      assert.match(bundledResult.errors[0], /declares 2 Feature blocks/i);

      // (c) dropped scenario count mismatch (20 != 21)
      const countDir = join(dir, 'count');
      mkdirSync(countDir);
      const twentyScenarios = Array.from(
        { length: 20 },
        (_, i) => `  Scenario: Case ${i + 1}\n    Given step ${i + 1}\n`,
      ).join('\n');
      writeFileSync(join(countDir, 'twenty.feature'), `Feature: Twenty\n${twentyScenarios}`);
      const countResult = await validateGherkinDirectory(countDir, { expectedScenarios: 21 });
      assert.equal(countResult.ok, false);
      assert.match(countResult.errors[0], /expected 21 scenarios, found 20/i);
    });
  });

  it('handles indented Feature headers, Rule-nested scenarios, and Feature text inside DocStrings', async () => {
    await withTempDirAsync(async (dir) => {
      const featureText = [
        '  Feature: Indented feature with Rule and DocString',
        '    Scenario: Top-level scenario with DocString',
        '      Given a document containing:',
        '        """',
        '        Feature: Not a second feature header',
        '        """',
        '      Then it parses as a single feature',
        '',
        '    Rule: Nested rule block',
        '      Scenario: Scenario inside Rule',
        '        Given a rule precondition',
        '        Then it is counted accurately',
      ].join('\n');

      assert.equal(countFeatureDeclarations(featureText), 1);

      writeFileSync(join(dir, 'regression.feature'), featureText);
      const result = await validateGherkinDirectory(dir, { expectedScenarios: 2 });
      assert.equal(result.ok, true, `unexpected errors: ${JSON.stringify(result.errors)}`);
      assert.equal(result.scenarios, 2);
    });
  });
});

describe('Control 4 (AS-C1): validate-kanban-content.mjs', () => {
  it('fails on missing payload-tickets tag, malformed JSON, unlinked ADR amendment, and missing cited ADR', () => {
    withTempDir((dir) => {
      const adrDir = join(dir, 'adr');
      mkdirSync(adrDir);
      writeFileSync(
        join(adrDir, '0006-sample.md'),
        '# 0006. Sample\n\n**Amends tickets:** AUTH-020\n',
      );

      // (a) missing script tag
      const missingHtml = join(dir, 'missing.html');
      writeFileSync(missingHtml, '<html><body>no payload</body></html>');
      const missingRes = validateKanbanContent({ kanbanPath: missingHtml, adrDir });
      assert.equal(missingRes.ok, false);
      assert.match(missingRes.problems[0], /no <script id="payload-tickets">/i);

      // (b) malformed JSON -> clean structured diagnostic, never uncaught SyntaxError
      const badJsonHtml = join(dir, 'bad-json.html');
      writeFileSync(
        badJsonHtml,
        '<html><script id="payload-tickets" type="application/json">{broken</script></html>',
      );
      const badJsonRes = validateKanbanContent({ kanbanPath: badJsonHtml, adrDir });
      assert.equal(badJsonRes.ok, false);
      assert.match(badJsonRes.problems[0], /invalid JSON/i);

      // (c) declared ADR amendment not cited by AUTH-020
      const unlinkedHtml = join(dir, 'unlinked.html');
      writeFileSync(
        unlinkedHtml,
        '<html><script id="payload-tickets" type="application/json">[{"id":"AUTH-020","spec":"no citation"}]</script></html>',
      );
      const unlinkedRes = validateKanbanContent({ kanbanPath: unlinkedHtml, adrDir });
      assert.equal(unlinkedRes.ok, false);
      assert.ok(unlinkedRes.problems.some((p) => p.includes('ADR-0006') && p.includes('AUTH-020')));

      // (d) ticket cites non-existent ADR-9999
      const badCiteHtml = join(dir, 'bad-cite.html');
      writeFileSync(
        badCiteHtml,
        '<html><script id="payload-tickets" type="application/json">[{"id":"AUTH-020","spec":"See ADR-0006 and ADR-9999"}]</script></html>',
      );
      const badCiteRes = validateKanbanContent({ kanbanPath: badCiteHtml, adrDir });
      assert.equal(badCiteRes.ok, false);
      assert.ok(badCiteRes.problems.some((p) => p.includes('ADR-9999')));
    });
  });

  it('accepts payload-tickets script tags regardless of attribute order', () => {
    withTempDir((dir) => {
      const adrDir = join(dir, 'adr');
      mkdirSync(adrDir);
      writeFileSync(
        join(adrDir, '0006-sample.md'),
        '# 0006. Sample\n\n**Amends tickets:** AUTH-020\n',
      );

      const reversedAttrHtml = join(dir, 'reversed.html');
      writeFileSync(
        reversedAttrHtml,
        '<html><script type="application/json" data-source="test" id="payload-tickets">[{"id":"AUTH-020","spec":"Updated per ADR-0006"}]</script></html>',
      );
      const res = validateKanbanContent({ kanbanPath: reversedAttrHtml, adrDir });
      assert.equal(res.ok, true, `unexpected problems: ${JSON.stringify(res.problems)}`);
      assert.equal(res.declared, 1);
      assert.equal(res.citedCount, 1);
    });
  });
});

describe('Control 5 (AS-C1): validate-asyncapi.mjs, check-generated.mjs, and generate-stub-impl.mjs', () => {
  it('validate-asyncapi.mjs fails on malformed YAML, missing file, and zero channels/operations, and passes on repo spec', async () => {
    await withTempDirAsync(async (dir) => {
      const missingRes = await validateAsyncApi(join(dir, 'does-not-exist.yaml'));
      assert.equal(missingRes.ok, false);

      const badYaml = join(dir, 'malformed.yaml');
      writeFileSync(badYaml, 'asyncapi: 3.0.0\ninfo:\n  title: [unclosed\n');
      const malformedRes = await validateAsyncApi(badYaml);
      assert.equal(malformedRes.ok, false);

      const emptySpec = join(dir, 'empty-channels.yaml');
      writeFileSync(
        emptySpec,
        'asyncapi: 3.0.0\ninfo:\n  title: Empty\n  version: 1.0.0\nchannels: {}\noperations: {}\n',
      );
      const emptyRes = await validateAsyncApi(emptySpec);
      assert.equal(emptyRes.ok, false);
      assert.ok(emptyRes.errors.some((e) => /zero channels/i.test(e.message)));
    });

    const liveRes = await validateAsyncApi(join(REPO_ROOT, 'specs/auth-separation_events_v1.yaml'));
    assert.equal(liveRes.ok, true);
    assert.equal(liveRes.channels, 4);
    assert.equal(liveRes.operations, 5);
  });

  it('check-generated.mjs detects both modified and untracked files under Generated/ while ignoring unrelated paths', () => {
    const clean = findGeneratedDrift(
      ['services/authn/README.md'],
      ['services/authn/tests/scratch.txt'],
    );
    assert.equal(clean.ok, true);
    assert.equal(clean.drift.length, 0);

    const drifted = findGeneratedDrift(
      ['services/authn/src/AuthSeparation.AuthN/Generated/AuthNController.g.cs'],
      ['services/authn/src/AuthSeparation.AuthN/Generated/Extra.g.cs'],
    );
    assert.equal(drifted.ok, false);
    assert.deepEqual(drifted.drift, [
      'services/authn/src/AuthSeparation.AuthN/Generated/AuthNController.g.cs',
      'services/authn/src/AuthSeparation.AuthN/Generated/Extra.g.cs',
    ]);
  });

  it('generate-stub-impl.mjs fails on invalid inputs and wrapped multi-line abstract signatures', () => {
    assert.throws(
      () => generateStubImplSource('Test.g.cs', 'namespace Demo { public class NotAbstract {} }'),
      /no namespace or abstract controller class/i,
    );

    assert.throws(
      () =>
        generateStubImplSource(
          'Test.g.cs',
          'namespace Demo\n{\n    public abstract class FooController : ControllerBase\n    {}\n}',
        ),
      /does not end in 'Base'/i,
    );

    assert.throws(
      () =>
        generateStubImplSource(
          'Test.g.cs',
          'namespace Demo\n{\n    public abstract class FooControllerBase : ControllerBase\n    {}\n}',
        ),
      /no abstract operations/i,
    );

    const wrappedSource = [
      'namespace Demo',
      '{',
      '    public abstract class FooControllerBase : ControllerBase',
      '    {',
      '        public abstract System.Threading.Tasks.Task<Microsoft.AspNetCore.Mvc.IActionResult> Wrapped(',
      '            string first,',
      '            string second);',
      '    }',
      '}',
    ].join('\n');
    assert.throws(
      () => generateStubImplSource('Wrapped.g.cs', wrappedSource),
      /refusing to silently drop an operation/i,
    );

    const validSource = [
      'namespace AuthSeparation.AuthZ.Generated',
      '{',
      '    public abstract class AuthZControllerBase : Microsoft.AspNetCore.Mvc.ControllerBase',
      '    {',
      '        public abstract System.Threading.Tasks.Task<Microsoft.AspNetCore.Mvc.ActionResult<DecisionResponse>> CheckDecision([Microsoft.AspNetCore.Mvc.FromBody] DecisionRequest body);',
      '    }',
      '}',
    ].join('\n');
    const out = generateStubImplSource('services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs', validSource);
    assert.equal(out.implClass, 'AuthZController');
    assert.equal(out.operationCount, 1);
    assert.match(out.content, /ADR-0005 bounded slice/);
    assert.doesNotMatch(out.content, /AUTH-020/);
  });

  it('CLI entrypoint of check-dotnet-audit.mjs exits non-zero on unknown flag', () => {
    const res = spawnSync(
      process.execPath,
      [join(REPO_ROOT, 'scripts/check-dotnet-audit.mjs'), '--bogus'],
      { encoding: 'utf8' },
    );
    assert.equal(res.status, 1);
    assert.match(res.stderr, /Unknown argument/i);
  });
});
