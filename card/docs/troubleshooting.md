# Troubleshooting

## Card names and sizing

- **No Name field under Appearance?** Update the bundled HomeCall integration to a version with card names, restart Home Assistant and refresh the dashboard. See [refreshing an older layout](#an-older-or-smaller-layout-remains-visible) if the old editor persists.
- **The label appears twice.** If you added a label with `card_mod`, remove only the label rule, such as the `ha-card::after` rule that inserts the room name. Keep any unrelated styles.
- **The wrong room receives announcements.** Open **Default recipients → Custom selection** and check the speakers. Renaming or duplicating a card does not change its recipients.
- **The card is too short.** In **Layout**, enable **Fit height to content** or set at least two rows for a named card. In YAML, check for `rows: 1` under `grid_options`.
- **The label ends in an ellipsis or the microphone stops growing.** Try a wider card. A shorter name also helps on small screens. [Compare the layouts](configuration.md#sections-sizing).

## An older or smaller layout remains visible

Check all open dashboard tabs. A tab keeps the JavaScript class it loaded until it refreshes; toggling configuration does not reload the resource. Update HomeCall and restart HA, then refresh each tab. The integration updates the content-versioned URL for UI-managed resources automatically. For YAML-managed resources, use `/homecall-assets/homecall-card.js` without a version suffix.

Judge geometry outside the editor: the preview and dashboard edit handles change available width. Hiding the picker cannot remove the need for recording footer clearance, so the size increase may be small.

## Missing card or custom element error

Confirm `homecall-card.js` is registered as a JavaScript **module**, the resource URL loads successfully, and the YAML type is `custom:homecall-card`. Install or update HomeCall, which includes both the backend routes and card.

## Microphone access fails

HomeCall records through the dashboard. Open it at an address beginning with `https://` and allow microphone access for that site or app.

- **Home Assistant Link.** If remote access is enabled, open your [Nabu Casa HTTPS address](https://www.home-assistant.io/docs/configuration/remote/) in a browser and try the microphone there.
- **Local access.** A local HTTPS address with a certificate your device trusts also works. Local speakers can still fetch audio over HTTP. You do not need a public address just to record.
- **Companion App.** If recording works away from home but fails on Wi-Fi, check the [internal and external addresses](https://companion.home-assistant.io/docs/troubleshooting/networking/) for your server. The app may switch to a local HTTP address at home. Try the HTTPS address in your browser to confirm.

Recent Companion App versions support [two-way camera audio](https://www.home-assistant.io/integrations/camera/) over local HTTP. That feature streams the microphone to a camera. HomeCall uses the dashboard’s audio recorder, which still needs a secure connection.

If the dashboard is already on HTTPS, check the microphone permissions in the operating system and the browser or app. Confirm that the correct input device is selected.

The AudioWorklet module is supplied by the integration. If the card cannot load the recorder, update HomeCall, restart HA and refresh the dashboard. Recording readiness follows the first input samples, not a fixed delay.

## Delayed playback or missing opening words

The button shows preparation progress immediately after a tap; speak when it turns red and the waveform starts. The card prepares its recorder code and a suspended audio context ahead of time, but microphone access starts only on tap. Browser or OS microphone startup can still take time. Diagnostics include `recorder_prepared_before_tap` to distinguish prepared starts from starts that still need to load the recorder.

Enable **Show diagnostics** under **Troubleshooting** in the card editor (`show_diagnostics: true` in YAML). It defaults to off. After sending, open the status icon, expand **Diagnostics**, and use **Copy diagnostics**. Copy refreshes first-fetch timings when the trace is still available. Browser upload-request time includes network transfer, server processing and response; it is not pure upload time. HA timings identify body read, validation, conversion, per-target service calls, and time from clip creation to first audio GET. Acceptance and retrieval do not prove audible playback. Traces expire after three minutes and contain no recorded audio or bearer links.

In HomeCall settings, expand the speaker and use **Test**, then copy the available diagnostics. This checks the delivery path without using the microphone. It also previews the saved chime when enabled for that route and sends the slider’s current volume for an enabled override. [Integration troubleshooting](../../docs/troubleshooting.md#announcement-chime-and-volume)

## No speakers or send rejected

Check the integration’s speaker selection and available allowed Alexa, DLNA, Sonos, Music Assistant, Google Cast, EchoMuse or Voice Satellite entities. DLNA requires a confirmed sound test. A custom default target cannot bypass that allowlist. An empty explicit target list leaves the action unavailable until speakers are selected.

## Request accepted but audio did not play

Read [integration troubleshooting](https://github.com/thomasgregg/homecall/blob/main/docs/troubleshooting.md). The card reports request acceptance and audio retrieval, not acoustic playback.

For an issue, provide the HA and HomeCall versions, browser/OS, card YAML with private entity names removed, card dimensions, whether the picker is visible, and reproduction steps. Avoid including recorded speech or receipt tokens.

## DLNA playback

Add the speaker in HomeCall settings through a successful sound test first. Check **Show in the card** and its HA availability. The integration chooses the delivery route for each configured entity. Connection and test failures are handled in the integration’s DLNA settings. Playback replaces current media. Optional Resume music after announcements is configured per speaker in the integration, not in the card.

## Other local speakers

Add Sonos, Music Assistant, Google Cast, EchoMuse or Voice Satellite players in the integration’s matching speaker section, select card visibility and save. Sound tests are optional. Check that the speaker, server or controller can reach Home Assistant’s local audio address. Select one route per physical speaker to avoid duplicate messages.

Google Cast replaces current playback without automatic restoration. EchoMuse uses ESPHome announcement support and delegates music handling to its controller; community message playback is reported, while installed firmware/controller versions and music continuation remain unverified. See the integration’s [Google Cast guide](https://github.com/thomasgregg/homecall/blob/main/docs/google-cast.md) and [EchoMuse guide](https://github.com/thomasgregg/homecall/blob/main/docs/echomuse.md).
