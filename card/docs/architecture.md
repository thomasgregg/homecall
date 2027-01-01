# Architecture and testing

## Source and distribution

`src/homecall-card.js` owns the custom element, native editor, recording lifecycle, and translations. `src/layout.js` contains deterministic geometry and recipient popover bounds. `scripts/build.mjs` bundles these into `custom_components/homecall/frontend/homecall-card.js` in the parent integration repository. The integration serves this self-contained module at `/homecall-assets/homecall-card.js` and registers it with Lovelace. Its build version comes from the integration manifest.

The checked-in bundle is generated; edit source, run `npm run build`, and commit source and bundle together. CI rebuilds and fails if they diverge.

## Card names and layout

`homeCallName` trims and collapses whitespace. A blank name uses the existing unnamed layout. For a nonempty name, `getGridOptions()` recommends six columns and sets both the default and minimum height to two rows. `homeCallNamedLayout` reserves space for the measured label and the widest countdown even when the timer is hidden. The countdown and discard button share the microphone’s vertical center.

When only `name` or `grid_options` changes on a mounted card, `setConfig` updates the existing view in place. Switching between named and unnamed layouts triggers a measurement. Editing the text within a single line leaves the controls in place. A `ResizeObserver` handles changes to the card and label dimensions. The named preview waits for valid dimensions before showing the controls, preventing a briefly oversized microphone during editor updates.

### Unnamed card geometry

- Cards below 120px high use a horizontal layout: the action and discard share the vertical centerline. The speaker is centered alone when the timer is hidden; when visible, the speaker icon and timer form a centered group with a clear gap. With no picker, the timer and recording dot are centered vertically. The action is up to 36px across; the waveform stays between the side controls. Speaker selection opens in a viewport-bounded popover outside the card. Existing native icons, controls, theme colors, fonts, and countdown behavior are reused.
- Taller cards keep the existing layout. Their action diameter stays within 52–240px and scales with available width and height.
- With a picker, the action clears the selector's upper corner using its actual height: 32px for the text selector and 44px for the compact header.
- With no picker and no caption, the action stays vertically centered.
- A caption appears only when the center footer slot has enough room. With no picker and a visible caption, the action may move upward to use available space.
- Captions share Home Assistant's standard caption font size in every state and wrap to at most two lines in the existing footer slot. Long actions use concise captions while their full descriptions remain available to assistive technology and in the button tooltip. Compact cards use the spinner and recording indicators when there is no caption slot.
- Full-size caption cards use an 8px bottom footer inset while retaining their top and side padding and native 44px footer touch areas. The halo leaves at least 12px above a two-line caption.
- Compact icon-only cards keep footer controls inset by 8px plus the card border. Their timer omits the additional end inset used on larger cards.
- The full decorative halo reserves at least 8px clearance from delete and timer rectangles, even while those controls are hidden. This keeps size and position stable during recording.
- A 120px-high two-row card reserves the same footer clearance below and above 200px wide. Its circle grows with the available width instead of shrinking when dashboard edit mode changes the card width slightly. Padding and footer alignment stay unchanged.
- Small cards can show only a modest size increase when hiding the picker. Footer clearance remains a constraint.

## Audio lifecycle

The browser captures mono floating-point samples with an AudioWorklet, writes a PCM WAV payload locally, and sends it only when the user taps Send. The integration serves the recorder protocol v1 module at `/homecall-assets/homecall-recorder-worklet.js`. The recorder and card ship in the same integration release. Readiness acknowledges the first input quantum, including silence. Ordered chunks retain those samples, and stop flushes the partial final buffer before acknowledging completion. The processor enforces 60 seconds by sample count. Discard and disconnect stop capture immediately and invalidate asynchronous work using session tokens.

Microphone startup does not wait for a fresh status request. The card freezes the loaded recipient selection; the upload endpoint validates current availability and authorization. Diagnostics record browser durations separately from HA durations, so no timestamps are compared across machines. A separate diagnostic ID allows the originating HA user to retrieve stage timings without disclosing the audio bearer token.

While visible and ready, the card prepares a suspended audio context and loads the recorder module without requesting microphone access. A tap immediately shows preparation progress, resumes that context on the user gesture and requests a fresh microphone stream. Successful recording completion stops every microphone track and suspends the reusable context. Hiding or removing the card closes it; a final flush already in progress finishes before releasing capture. Cancellation during startup disposes its context so late work cannot resume a new recording. Diagnostics identify whether the recorder was prepared before the tap. Browser microphone acquisition still has unavoidable startup latency; speech before input samples arrive cannot be recovered.

Capture requests 48 kHz to match HA's accepted WAV format and keep a full minute below the upload size limit. Unexpected track termination or audio-context interruption releases capture and rejects the incomplete recording. The backend rechecks recipients after encoding and uses a lifecycle generation to prevent pending uploads or tests from sending or retaining new audio across unload/reload.

The backend owns encoding, allowed recipients, and delivery links for Alexa, DLNA, Sonos, Music Assistant, Google Cast, EchoMuse and Voice Satellite. The card uploads one recording with the selected entity IDs; it does not implement speaker protocols. The frontend never stores an Amazon credential or adds credentials to audio links.

## Test layers

1. Unit tests load the source in an isolated JavaScript VM and exercise session cancellation, immediate startup feedback, recorder preparation and cleanup, automatic reset, and selection retention.
2. Geometry tests cover card sizes, measured footer widths, and 72 popover containment scenarios.
3. Playwright loads the distributed bundle in Chromium and WebKit with controlled stand-ins for Home Assistant elements. Tests exercise the real mounted custom element and both the in-place and full rebuild paths in `setConfig`, plus full-halo gaps, card-edge insets, and fixed geometry across phases. Browser-window resize tests use a fluid card width and the real ResizeObserver: widening, narrowing, rapid successive changes, the 200px control boundary, and the 172px regression case. They cover English/German and speaker selection on/off during idle, preparation, and recording, using the production countdown renderer. Additional checks cover full-size width and height changes, returning from compact layouts, two-line caption clearance, balanced top/bottom spacing, and the visible speaker/countdown group across one-row widths and states.
4. Hardware acceptance checks use an actual HA instance and devices on the affected playback routes. Native component styling and hardware playback cannot be proven by the stand-in browser fixture.

Playwright retains failure traces locally under `card/test-results/`; the current integration CI reports results in its job logs. The mock fixture never requests the microphone and never contacts Amazon.
