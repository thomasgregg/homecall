# Contributing

Open an issue before a substantial behavior or architecture change. Include the concrete problem, expected result, and a minimal reproduction. Keep pull requests focused and add a regression test for a fixed bug.

## Setup and checks

Run these commands from the repository root with Python 3.14 and Node.js 22 or newer. Install FFmpeg and ffprobe with your system package manager.

```sh
python3.14 -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
ruff check .
ruff format --check .
pytest --cov=custom_components.homecall --cov-branch --cov-precision=2 --cov-report=term-missing --cov-fail-under=98
npm ci
npm ci --prefix card
npm run build:card
npm run format:card:check
npm run test:recorder
npm run test:card
npx playwright install chromium webkit
npm run test:browser
npm run test:card:browser
```

Tests import real Home Assistant modules and exercise WAV parsing, real FFmpeg conversion, HTTP handler behavior, settings permissions, device filtering, expiring tokens, and configuration flows. Service calls are mocked so tests do not contact Amazon or announce to real speakers. Audible playback and music handling require route-specific hardware checks. See [tested devices and features](docs/speaker-compatibility.md#tested-devices-and-features) for results.

## Reviewing behavior

Describe what changes for the user and what you tested. For UI changes, include idle and recording screenshots at the smallest supported card size, a normal size, and with the picker on and off. Check hover areas, timer/dot, border insets, and equal icon-only top/bottom spacing together. A passing helper test does not replace a native Home Assistant visual check.

Never include real credentials, recordings, delivery URLs, or personal dashboard screenshots in fixtures. Service-boundary fakes must fail loudly when unsupported methods are used.

## Release checklist

1. Update the version in `custom_components/homecall/manifest.json` and `pyproject.toml`, plus `card/package.json` and its lockfile, and add a changelog entry.
2. Run all checks locally and confirm CI passes.
3. Check native setup and actual playback on the affected speaker routes in HA. Record hardware checks performed and any unverified routes in the release validation.
4. Tag `v<version>` and push the tag. The release workflow validates and publishes the distribution asset.
5. Install the published asset through HACS or the manual instructions to verify packaging.

Use `v<version>-beta.<number>` from the beta branch for opt-in builds. The same workflow publishes these as pre-releases.

MIT is the project's license. Contributions are provided under that license.

The administrative settings UI has browser regression tests. Run `npm ci`, install matching browsers with `npx playwright install chromium webkit`, then run `npm run test:browser`. Chromium and WebKit fixtures verify the seven speaker groups, test confirmation, failure handling and selection preservation. They use native-control stand-ins; real HA styling and audible playback still need device checks.

## Integration UI conventions

Use Home Assistant components for controls: `ha-form` with native selectors, `ha-button`, `ha-checkbox`, `ha-alert`, and HA list components. Let components inherit their default theme colours, typography, icon sizing, and header styles. Use theme variables for supporting text; never hardcode colours or restyle control internals. Custom CSS should handle layout and spacing only. Primary actions use the native brand variant; secondary actions use plain brand buttons. Check long names and narrow screens before releasing.

## Release note format

Update `RELEASE_TITLE.txt` with a short summary before tagging. Use that summary as the GitHub release title. Home Assistant Marketplace and HACS already add the version from the Git tag when they display release notes. Use the following order for the notes.

1. **Changes** — the version's changelog entry, describing user-visible behavior.
2. **Installation** — Marketplace and manual instructions, including restart and dashboard refresh.
3. **Validation** — checks actually performed and any material validation limits. Never invent historical test results.
4. **Full changelog** — a link comparing the previous published release with this tag, or the initial tag's commits.

Finish with a short invitation to star HomeCall on GitHub.

The release workflow generates notes with `scripts/release-notes.py`. Do not replace them with GitHub's generated changelog-only notes. If editing release notes afterward, preserve this structure and record any additional validation accurately.

## Bundled card

The card source and browser tests live in `card/`. Run `npm ci --prefix card`, then `npm run build:card`, `npm run format:card:check`, `npm run test:card` and `npm run test:card:browser` from the repository root. Commit the generated `custom_components/homecall/frontend/homecall-card.js` with the source. Its embedded version comes from the integration manifest. The release workflow verifies a clean rebuild and ships it inside `homecall.zip`.
