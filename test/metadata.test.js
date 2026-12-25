const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const PNG_SIGNATURE_SIZE = 8;

function readText(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function readPackageJson() {
  return JSON.parse(readText('package.json'));
}

function readIgnoreEntries(relativePath) {
  return readText(relativePath)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function readPngSize(relativePath) {
  const fileBuffer = fs.readFileSync(path.join(rootDir, relativePath));
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  assert.deepEqual(fileBuffer.subarray(0, PNG_SIGNATURE_SIZE), pngSignature);

  return {
    width: fileBuffer.readUInt32BE(16),
    height: fileBuffer.readUInt32BE(20),
  };
}

test('package metadata is public-ready and clearly unofficial', () => {
  const packageJson = readPackageJson();

  assert.equal(packageJson.name, 'vscode-codex-cli-launcher');
  assert.equal(packageJson.private, true);
  assert.equal(packageJson.displayName, 'Codex CLI Launcher — Run OpenAI Codex in a Side Terminal');
  assert.equal(packageJson.description, 'Launch the OpenAI Codex AI coding agent in a side terminal from the VS Code editor toolbar. Unofficial; uses your existing CLI setup on Windows, macOS, and Linux.');
  assert.equal(packageJson.publisher, 'mikesoft');
  assert.equal(packageJson.version, '0.1.10');
  assert.equal(packageJson.icon, 'media/icon.png');
  assert.equal(packageJson.license, 'MIT');
  assert.equal(packageJson.repository, 'github:TheStreamCode/codex-cli-launcher');
  assert.equal(packageJson.bugs.url, 'https://github.com/TheStreamCode/codex-cli-launcher/issues');
  assert.equal(packageJson.homepage, 'https://marketplace.visualstudio.com/items?itemName=mikesoft.vscode-codex-cli-launcher');
  assert.equal(packageJson.engines.vscode, '^1.103.0');
  assert.deepEqual(packageJson.capabilities.untrustedWorkspaces.restrictedConfigurations, [
    'codexCliLauncher.cliCommand',
  ]);
  assert.ok(packageJson.keywords.includes('codex'));
  assert.ok(packageJson.keywords.includes('openai'));
  assert.ok(packageJson.keywords.includes('coding agent'));
});

test('package contributes launcher commands, toolbar item, and launch settings', () => {
  const packageJson = readPackageJson();
  const [openCliCommand, openSettingsCommand] = packageJson.contributes.commands;

  assert.equal(openCliCommand.command, 'codexCliLauncher.openCli');
  assert.equal(openCliCommand.title, 'Open Codex CLI in Side Terminal');
  assert.equal(openCliCommand.category, 'Codex CLI Launcher');
  assert.deepEqual(openCliCommand.icon, {
    light: './media/launcher-mark.svg',
    dark: './media/launcher-mark.svg',
  });
  assert.equal(openSettingsCommand.command, 'codexCliLauncher.openSettings');
  assert.equal(packageJson.contributes.menus['editor/title'][0].command, 'codexCliLauncher.openCli');
  assert.equal(packageJson.contributes.menus['editor/title'][0].group, 'navigation');

  const settings = packageJson.contributes.configuration.properties;
  assert.equal(settings['codexCliLauncher.cliCommand'].default, 'codex');
  assert.equal(settings['codexCliLauncher.cliCommand'].scope, 'machine');
  assert.equal(settings['codexCliLauncher.terminalName'].default, 'Codex CLI');
  assert.equal(settings['codexCliLauncher.terminalName'].scope, 'window');
  assert.equal(settings['codexCliLauncher.autoInstall'], undefined);
});

test('extension assets are packaged on expected paths', () => {
  const marketplaceIcon = readPngSize('media/icon.png');
  const commandIcon = readText('media/launcher-mark.svg');

  assert.equal(marketplaceIcon.width, 256);
  assert.equal(marketplaceIcon.height, 256);
  assert.match(commandIcon, /<svg/i);
  assert.ok(commandIcon.length > 0);
});

test('GitHub social preview is deterministic and repository-only', () => {
  const socialPreview = readPngSize('.github/social-preview.png');
  const socialPreviewSource = readText('.github/social-preview.svg');

  assert.equal(socialPreview.width, 1280);
  assert.equal(socialPreview.height, 640);
  assert.match(socialPreviewSource, /UNOFFICIAL · OPEN SOURCE/);
  assert.match(socialPreviewSource, /One click\. Fresh side terminal\. Local CLI\./);
  assert.doesNotMatch(socialPreviewSource, /<image/i);
  assert.doesNotMatch(socialPreviewSource, /openai/i);
});

test('README follows the shared section order and keeps setup, privacy, and affiliation guidance', () => {
  const readme = readText('README.md');
  const headings = [...readme.matchAll(/^## (.+)$/gm)].map((match) => match[1]);

  assert.match(readme, /^# Codex CLI Launcher$/m);
  assert.deepEqual(headings, [
    'Install',
    'Quick start',
    'Features',
    'Requirements',
    'Configuration',
    'Privacy and security',
    'Troubleshooting',
    'Development',
    'Support',
    'Contributing',
    'License',
  ]);
  assert.match(readme, /actions\/workflows\/ci\.yml\/badge\.svg/);
  assert.match(readme, /License-MIT/);
  assert.match(readme, /Maintained by \[Michael Gasperini \(Mikesoft\)\]\(https:\/\/mikesoft\.it\)/);
  assert.match(readme, /unofficial VS Code extension/i);
  assert.match(readme, /not affiliated with, endorsed by, sponsored by, or approved by OpenAI/i);
  assert.match(readme, /\[Visual Studio Marketplace\]\(https:\/\/marketplace\.visualstudio\.com\/items\?itemName=mikesoft\.vscode-codex-cli-launcher\)/);
  assert.match(readme, /\[Open VSX\]\(https:\/\/open-vsx\.org\/extension\/mikesoft\/vscode-codex-cli-launcher\)/);
  assert.match(readme, /machine-scoped and cannot be supplied by a repository/i);
  assert.match(readme, /macOS \| Supported; not currently included in the CI matrix/);
  assert.match(readme, /https:\/\/learn\.chatgpt\.com\/docs\/codex\/cli/);
  assert.match(readme, /does not download installers, create installation scripts, or run package-manager installation commands/i);
  assert.match(readme, /does not collect telemetry, analytics, or personal data/i);
  assert.match(readme, /PowerShell[\s\S]*call operator/i);
  assert.match(readme, /npm run check/);
  assert.doesNotMatch(readme, /Current documented release/);
});

test('legal and support documents are present and do not overclaim affiliation', () => {
  const trademarks = readText('TRADEMARKS.md');
  const support = readText('SUPPORT.md');
  const security = readText('SECURITY.md');
  const license = readText('LICENSE');
  const contributing = readText('CONTRIBUTING.md');

  assert.match(trademarks, /This project is not affiliated with, endorsed by, sponsored by, or approved by OpenAI/i);
  assert.match(trademarks, /All product names, logos, brands, and trademarks are property of their respective owners/i);
  assert.match(support, /GitHub Issues/);
  assert.match(support, /michael@mikesoft\.it/);
  assert.match(security, /Please do not report security vulnerabilities through public GitHub issues/i);
  assert.match(license, /MIT License/);
  assert.match(contributing, /Do not add official OpenAI or Codex logos/i);
});

test('package scripts use deterministic local tooling entry points', () => {
  const packageJson = readPackageJson();

  assert.equal(packageJson.scripts.compile, 'node ./node_modules/typescript/bin/tsc -p . --pretty false');
  assert.equal(packageJson.scripts.test, 'node ./node_modules/typescript/bin/tsc -p . --pretty false && node --test test/*.test.js && node ./test/integration/runTest.js');
  assert.equal(packageJson.scripts.check, 'node ./node_modules/typescript/bin/tsc -p . --pretty false && node --test test/*.test.js && node ./test/integration/runTest.js && node ./node_modules/@vscode/vsce/vsce ls');
  assert.equal(packageJson.scripts.package, 'node ./node_modules/@vscode/vsce/vsce package');
  assert.equal(packageJson.scripts.audit, 'npm audit --audit-level=high');
  assert.equal(packageJson.devDependencies['@types/vscode'], '1.103.0');
});

test('no script can overwrite the published launcher artwork', () => {
  const packageJson = readPackageJson();

  assert.equal(packageJson.scripts['generate:icon'], undefined);
  assert.equal(fs.existsSync(path.join(rootDir, 'scripts', 'generate-icon.js')), false);
});

test('ignore rules keep generated, local, and engineering-only files out of artifacts', () => {
  const gitignoreEntries = readIgnoreEntries('.gitignore');
  const vscodeignoreEntries = readIgnoreEntries('.vscodeignore');

  assert.ok(gitignoreEntries.includes('node_modules/'));
  assert.ok(gitignoreEntries.includes('.vscode-test/'));
  assert.ok(gitignoreEntries.includes('.vsce/'));
  assert.ok(gitignoreEntries.includes('*.vsix'));
  assert.ok(gitignoreEntries.includes('out/'));
  assert.ok(!gitignoreEntries.includes('package-lock.json'));

  assert.ok(vscodeignoreEntries.includes('src/**'));
  assert.ok(vscodeignoreEntries.includes('test/**'));
  assert.ok(vscodeignoreEntries.includes('docs/**'));
  assert.ok(vscodeignoreEntries.includes('scripts/**'));
  assert.ok(vscodeignoreEntries.includes('.github/**'));
  assert.ok(vscodeignoreEntries.includes('.editorconfig'));
  assert.ok(vscodeignoreEntries.includes('.gitattributes'));
  assert.ok(vscodeignoreEntries.includes('AGENTS.md'));
  assert.ok(vscodeignoreEntries.includes('out/**/*.map'));
  assert.ok(vscodeignoreEntries.includes('tsconfig.json'));
  assert.ok(vscodeignoreEntries.includes('package-lock.json'));
});

test('CI validates the extension with npm on Windows and Linux', () => {
  const workflow = readText('.github/workflows/ci.yml');

  assert.match(workflow, /^name: CI$/m);
  assert.match(workflow, /windows-latest/);
  assert.match(workflow, /ubuntu-latest/);
  assert.match(workflow, /cache: npm/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run audit/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /timeout-minutes: 15/);
  assert.match(workflow, /cancel-in-progress: true/);
  assert.doesNotMatch(workflow, /uses:\s+[^\s]+@v\d+/);
});

test('repository governance files provide structured contribution paths', () => {
  const codeowners = readText('.github/CODEOWNERS');
  const bugReport = readText('.github/ISSUE_TEMPLATE/bug_report.yml');
  const featureRequest = readText('.github/ISSUE_TEMPLATE/feature_request.yml');
  const issueConfig = readText('.github/ISSUE_TEMPLATE/config.yml');
  const agents = readText('AGENTS.md');
  const releaseGuide = readText('docs/releasing.md');

  assert.match(codeowners, /@TheStreamCode/);
  assert.match(bugReport, /^name: Bug report$/m);
  assert.match(bugReport, /placeholder: Copy the installed version from the Extensions view\./);
  assert.match(featureRequest, /^name: Feature request$/m);
  assert.match(issueConfig, /security\/advisories\/new/);
  assert.doesNotMatch(bugReport, /placeholder: 0\.1\.8/);
  assert.match(agents, /^# Repository Instructions$/m);
  assert.match(agents, /## Security invariants/);
  assert.match(releaseGuide, /git tag -s vX\.Y\.Z/);
  assert.match(releaseGuide, /git tag -v vX\.Y\.Z/);
});

test('changelog documents the initial release scope', () => {
  const changelog = readText('CHANGELOG.md');
  const citation = readText('CITATION.cff');
  const readme = readText('README.md');
  const packageLock = JSON.parse(readText('package-lock.json'));

  assert.match(changelog, /^# Changelog$/m);
  assert.match(changelog, /Keep a Changelog/);
  assert.match(changelog, /## \[0\.1\.10\] - 2026-08-08/);
  assert.match(changelog, /^\[0\.1\.10\]: https:\/\//m);
  assert.match(readme, /releases\/latest/);
  assert.doesNotMatch(readme, /Current documented release/);
  assert.match(citation, /version: "0\.1\.10"/);
  assert.match(citation, /date-released: "2026-08-08"/);
  assert.equal(packageLock.version, '0.1.10');
  assert.equal(packageLock.packages[''].version, '0.1.10');
  assert.match(changelog, /## \[0\.1\.9\] - 2026-08-01/);
  assert.match(changelog, /launch-scoped listeners/);
  assert.match(changelog, /## \[0\.1\.8\] - 2026-08-01/);
  assert.match(changelog, /Bounded terminal shell-output capture/);
  assert.match(changelog, /## \[0\.1\.7\] - 2026-07-13/);
  assert.match(changelog, /Removed installer process execution/);
  assert.match(changelog, /## \[0\.1\.1\] - 2026-05-30/);
  assert.match(changelog, /Refreshed the Marketplace icon and editor toolbar launcher artwork/);
  assert.match(changelog, /## \[0\.1\.0\] - 2026-05-30/);
  assert.match(changelog, /Added Codex CLI launcher command/);
  assert.match(changelog, /Added consent-based guided install flow/);
  assert.match(changelog, /Added legal, support, security and trademark documentation/);
  assert.doesNotMatch(changelog, /social preview/i);
  assert.equal(readText('.github/CODEOWNERS').trim(), '* @TheStreamCode');
});
