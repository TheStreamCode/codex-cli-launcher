# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.10] - 2026-08-08

### Fixed

- Recognized PowerShell commands that use the `&` call operator with a quoted Codex executable path, while continuing to send the configured command to the shell unchanged.

### Changed

- Documented shell-specific Windows command examples.
- Clarified the README and Marketplace listing with clearer installation paths, a concise trust model and an explicit compatibility matrix.
- Removed unverified Cursor and Windsurf compatibility claims from Marketplace metadata.

### Security

- Updated transitive development dependencies to resolve the current `fast-uri`, `js-yaml` and `undici` advisories in the packaging toolchain.

## [0.1.9] - 2026-08-01

### Fixed

- Scoped every launch to its own disposal unit, so launch-scoped listeners and the shell-integration fallback timer are released when the launch completes or its terminal closes. They were previously appended to the extension subscription list on every launch and only released on deactivation, so repeated launches grew that list without bound.
- Stopped reading terminal shell output for custom CLI commands. Output was still buffered for every launch even though only the Codex missing-CLI check consumes it.

### Removed

- Removed the unused `scripts/generate-icon.js` placeholder generator and its `generate:icon` script. The published artwork is unchanged.

## [0.1.8] - 2026-08-01

### Changed

- Updated the missing-CLI link to the current official Codex CLI documentation.

### Security

- Bounded terminal shell-output capture and disabled output collection for custom CLI commands.
- Updated transitive development dependencies to resolve the `brace-expansion` denial-of-service advisory.

## [0.1.7] - 2026-07-13

### Changed

- Replaced the missing-CLI guided npm installation flow with a single link to the official Codex CLI installation documentation.
- Removed the automatic-install setting and generated temporary installer script.

### Security

- Removed installer process execution, including the child-process and shell-based installation path.

## [0.1.6] - 2026-07-13

### Changed

- Clarified trademark notices, third-party terms references and product metadata.

## [0.1.5] - 2026-07-10

### Changed

- Upgraded TypeScript from `^6.0.0` to `^7.0.0` (resolved 7.0.2). No source or configuration changes were required.
- Raised the minimum required VS Code version to `^1.103.0` and aligned `@types/vscode` to match, so `vsce` validation passes against the declared engine floor.

### Security

- Resolved npm audit vulnerabilities in transitive dependencies (`form-data`, `js-yaml`, `tmp`, `undici`) via `npm audit fix`.

## [0.1.4] - 2026-06-19

### Changed

- Raised the minimum required VS Code version to `^1.93.0`, the actual floor for the terminal shell integration APIs the launcher uses (previously declared `^1.86.0`, where those APIs are unavailable).

## [0.1.3] - 2026-06-12

### Changed

- Unified the `LICENSE` copyright holder to **Michael Gasperini (Mikesoft)**. No functional changes.

## [0.1.2] - 2026-06-12

### Changed

- Improved Marketplace discoverability with the **AI** and **Chat** categories, a more descriptive title and summary, and reordered keywords.
- Added Marketplace, Open VSX and GitHub Sponsors badges, a `sponsor` link and a pointer to **Super CLI** (the all-in-one launcher) to the README. No functional changes.

## [0.1.1] - 2026-05-30

### Changed

- Refreshed the Marketplace icon and editor toolbar launcher artwork.
- Rebuilt the VSIX package with the updated visual assets.

## [0.1.0] - 2026-05-30

### Added

- Added Codex CLI launcher command for the editor toolbar.
- Added side-terminal launch behavior with active-workspace working directory resolution.
- Added consent-based guided install flow for `npm install -g @openai/codex`.
- Added configurable command, terminal name and guided install settings.
- Added legal, support, security and trademark documentation.

[Unreleased]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.10...HEAD
[0.1.10]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.4...v0.1.7
[0.1.4]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/TheStreamCode/codex-cli-launcher/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/TheStreamCode/codex-cli-launcher/releases/tag/v0.1.0
