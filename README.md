![HomeCall. Your voice. Every room. A blue microphone connects to speakers throughout the house.](https://raw.githubusercontent.com/thomasgregg/homecall/de2db8d8ef2ce356eb811b3c9351bd7ba812bfec/docs/assets/homecall-hero.webp)

[![Tests](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml/badge.svg)](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml) [![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**HomeCall** is a Home Assistant integration for sending voice announcements to your speakers. With the optional [dashboard card](#dashboard-card), you can record “Dinner’s ready” once and play it in the kitchen, upstairs or throughout the house.

<!-- ha-marketplace:exclude-start -->

[![Open HomeCall in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=thomasgregg&repository=homecall&category=integration)

<!-- ha-marketplace:exclude-end -->

## Contents

- [Why HomeCall](#why-homecall)
- [Screenshots](#screenshots)
- [Dashboard card](#dashboard-card)
- [Speaker compatibility](#speaker-compatibility)
- [Which setup should I use?](#which-setup-should-i-use)
- [Before you start](#before-you-start)
- [Install](#install)
  - [Marketplace](#marketplace)
  - [Manual installation](#manual)
- [How it works](#how-it-works)
- [Documentation](#documentation)
- [Development](#development)

## Why HomeCall

- **Original voice:** send recorded audio rather than synthesized speech.
- **One room or many:** announce to selected Alexa, DLNA, Sonos, Music Assistant, Google Cast, EchoMuse or Voice Satellite speakers.
- **Native setup:** configure the public address and speakers shown in the card through Home Assistant.
- **Short-lived audio:** recordings are held in memory and delivery links expire after three minutes.
- **Clear feedback:** distinguish request acceptance from audio retrieval.
- **English and German:** setup and settings follow the Home Assistant language.

## Screenshots

Choose which speakers appear on your dashboard and test them from HomeCall’s integration settings.

[![HomeCall settings overview and expanded DLNA speaker options](docs/assets/ui-configuration.svg)](docs/assets/ui-configuration.svg)

## Dashboard card

Choose speakers before each message or give each room its own microphone. The card comes with HomeCall. Set the room name and speakers in Home Assistant’s visual editor. No YAML or custom CSS required.

[![The Living room card is recording with 47 seconds left. Kitchen and Outside are ready.](card/docs/assets/ui-rooms.png)](card/docs/configuration.md#one-card-per-room)

**[Dashboard card guide →](card/docs/configuration.md)**

## Speaker compatibility

**HomeCall supports Alexa/Echo, compatible DLNA speakers, Music Assistant players, Google Cast devices, Sonos through Home Assistant’s Sonos integration, EchoMuse Dots through ESPHome, and Voice Satellite browser kiosks.** Use Alexa through Home Assistant’s Alexa Devices integration, DLNA through DLNA Digital Media Renderer, Sonos through the Sonos integration, and Music Assistant players through the Music Assistant integration. You can combine these platforms.

DLNA speakers must pass a sound test before they can appear in the card. JBL Charge 5 Wi-Fi has been checked for basic MP3 playback; other renderers require their own test. Optional **Resume music after announcements** can restore the interrupted media item and seek where supported. It does not restore playlists, queues, or streaming-service sessions. See [DLNA configuration and limitations](docs/configuration.md#dlna-speakers).

Ideas and contributions for other speaker platforms are welcome. [Open an issue](https://github.com/thomasgregg/homecall/issues) to discuss support.

🟢 **Verified** on the noted setup · 🟠 **Unverified or conditional** · 🔴 **Unsupported or failed**

<table>
  <tr>
    <th valign="top">Protocol / integration</th>
    <th valign="top">Announcement playback</th>
    <th valign="top">Optional announcement chime</th>
    <th valign="top">Custom announcement volume</th>
    <th valign="top">Music continuation</th>
    <th valign="top">Tested hardware / scope</th>
  </tr>
  <tr>
    <td valign="top">Alexa Devices</td>
    <td valign="top">🟢 Recorded voice announcements verified.</td>
    <td valign="top">🟢 Optional chime confirmed by the user on their Alexa setup.</td>
    <td valign="top">—</td>
    <td valign="top">🟢 TuneIn radio resumed after Alexa SSML soundbank clips.</td>
    <td valign="top">Echo Show with Deutschlandfunk/TuneIn and soundbank clips. HomeCall-recording resume and other sources/models untested.</td>
  </tr>
  <tr>
    <td valign="top">DLNA</td>
    <td valign="top">🟢 MP3 playback verified; recorded voice verification pending.</td>
    <td valign="top">🟠 Combined chime and recording implemented; hardware verification pending.</td>
    <td valign="top">—</td>
    <td valign="top">🟠 Optional current-item restoration and seek where supported; hardware restoration unverified. No playlist/session restoration.</td>
    <td valign="top">JBL Charge 5 Wi-Fi; other renderers require the sound test.</td>
  </tr>
  <tr>
    <td valign="top">Sonos</td>
    <td valign="top">🟠 Uses native Sonos announcements. Direct Sonos hardware playback remains unverified.</td>
    <td valign="top">🟠 Combined chime and recording implemented; hardware verification pending.</td>
    <td valign="top">🟠 S2 with AudioClip. Hardware test pending.</td>
    <td valign="top">🟠 Delegated to Sonos; not hardware-verified.</td>
    <td valign="top">Simulated discovery, setup and service-call tests only. The community Sonos One SL test used Music Assistant, not this direct route.</td>
  </tr>
  <tr>
    <td valign="top">Music Assistant</td>
    <td valign="top">🟢 Recorded voice with the optional chime confirmed by the user on their tested MA setup. Community playback confirmed on Sonos One SL with MA 2.10.6. Separate Sync Group playback reported on Reddit.</td>
    <td valign="top">🟢 Combined two-tone chime and recording confirmed by the user. MA's additional pre-announcement cue is disabled. A Sonos One SL user reports the chime volume is good, but the recording is too loud. Other providers/groups need verification.</td>
    <td valign="top">🟢 Eligible standalone players. Verified on JBL via AirPlay 2.</td>
    <td valign="top">🟢 Ducking, continuation and volume restoration verified with MA-managed music through AirPlay 2. A Sonos One SL user on MA 2.10.6 also confirms MA-managed music resumed at its previous volume. 🟠 A Reddit Sync Group report describes abrupt transitions and track-position behavior.</td>
    <td valign="top">Earlier ducking test: JBL Charge 5 Wi-Fi, AirPlay 2, MA 2.10.5. New combined-audio confirmation: user's MA setup. Community test: Sonos One SL, MA 2.10.6; playback, chime and restoration of MA-managed music confirmed (Sonos firmware/protocol unspecified). Reddit Sync Group models/protocols unspecified; full pause/resume unverified.</td>
  </tr>
  <tr>
    <td valign="top">EchoMuse (ESPHome)</td>
    <td valign="top">🟢 Recorded message playback and opening-cutoff fix confirmed by a Reddit user.</td>
    <td valign="top">🟠 Combined chime and recording implemented; hardware verification pending.</td>
    <td valign="top">—</td>
    <td valign="top">🟠 Delegated to EchoMuse; hardware continuation unverified.</td>
    <td valign="top">User's EchoMuse Dots; installed firmware/controller versions unspecified. Music Assistant/SendSpin route not verified.</td>
  </tr>
  <tr>
    <td valign="top">Voice Satellite</td>
    <td valign="top">🟢 Recorded voice messages confirmed by the user on HA WinKiosk tablets over HTTPS.</td>
    <td valign="top">🟠 Combined chime and recording implemented; hardware verification pending.</td>
    <td valign="top">—</td>
    <td valign="top">🔴 No automatic restoration. The message replaces media playing on the kiosk's media player.</td>
    <td valign="top">User's HA WinKiosk tablets opening HA over HTTPS with an HTTP internal URL; installed versions unspecified. Other kiosk apps and the chime are unverified.</td>
  </tr>
  <tr>
    <td valign="top">Google Cast</td>
    <td valign="top">🟢 MP3 test playback verified on JBL; message playback reported by a Reddit Nest user.</td>
    <td valign="top">🟠 Skipped by default on direct Cast. Combined chime and recording available when the exception is disabled; hardware verification pending. Cast's native connection cue may still play.</td>
    <td valign="top">—</td>
    <td valign="top">🔴 No automatic restoration. Phone-started YouTube Music remained stopped in our test.</td>
    <td valign="top">JBL Charge 5 Wi-Fi; Reddit Nest model unspecified. Specific Nest models and Cast groups need further tests.</td>
  </tr>
</table>

A dash means HomeCall uses the route’s usual volume behavior. Music Assistant applies its player settings and limits. [Volume setup and tested hardware](docs/configuration.md#custom-announcement-volume)

Results apply to the tested setup, not every model or firmware version. The optional announcement chime column refers to the bundled two-tone cue combined with a recording. Custom MP3 chimes are covered by automated audio tests. Voice Satellite message playback on HA WinKiosk tablets was confirmed by the user on 25 November 2026. The latest Music Assistant combined-audio test and Alexa optional-chime playback were confirmed by the user on 6 October 2026. The Alexa chime test does not establish music restoration. Reddit reports confirm limited EchoMuse and Nest message playback; they do not verify the new chime on those routes. The Sonos report was clarified as Sonos One SL through Music Assistant 2.10.6, with chime playback and restoration of MA-managed music at its previous volume confirmed. It does not verify the direct Sonos route; the recording was reported too loud. DLNA requires a downloaded sound test and audible confirmation before adding a speaker. The other integrations offer optional sound tests.

User reports: [Music Assistant Sync Group](https://www.reddit.com/r/homeassistant/comments/1wycu0s/comment/pe579qq/), [EchoMuse cutoff fix](https://www.reddit.com/r/homeassistant/comments/1wycu0s/comment/pe7g2wf/), [Nest playback](https://www.reddit.com/r/homeassistant/comments/1wycu0s/comment/pe3tau1/).

The Alexa resume test used soundbank audio through the same Speak/SSML mechanism as HomeCall, with audible confirmation that the station resumed automatically. It did not test restoration after a HomeCall-hosted recorded MP3.

## Which setup should I use?

| Use case                                                                                | Recommended route                                                                                                               | What to expect                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Streaming music or playlists should continue after messages                             | **Music Assistant**, with music started through MA and announcements sent to its MA entity.                                     | MA owns the queue and handles announcements. Our AirPlay 2 test passed; test your chosen provider. MA supports many [music services](https://www.music-assistant.io/music-providers/), subject to provider and account requirements.                                           |
| Occasional messages on Nest or another Cast speaker, with music interruption acceptable | **Google Cast**.                                                                                                                | Simple local MP3 delivery, no MA server required. Current playback is replaced and does not automatically return. Specific Nest models and Cast groups require further tests.                                                                                                  |
| Keep casting YouTube Music directly from a phone and preserve its session               | 🔴 No verified HomeCall route for an audio-only Cast speaker. For dependable queue control, start music through **MA** instead. | Direct Cast interrupted our phone session; reopening the receiver did not restore it.                                                                                                                                                                                          |
| Existing Echo speakers                                                                  | **Alexa Devices**.                                                                                                              | Recorded voice playback is verified; Amazon must reach the public HTTPS audio URL. TuneIn radio resumed in the Echo Show soundbank test; recorded-MP3 restoration and other sources still need verification.                                                                   |
| Wall tablets or PC kiosks running the Voice Satellite card                              | **Voice Satellite**.                                                                                                            | The kiosk's browser plays the message through its Voice Satellite media player, over HTTP or HTTPS. Media already playing on the kiosk is replaced. Confirmed on HA WinKiosk tablets.                                                                                      |
| EchoMuse-flashed Dots                                                                   | **EchoMuse (ESPHome)**.                                                                                                         | Local announcement delivery without Music Assistant or Amazon’s Alexa service. Requires an EchoMuse controller and compatible ESPHome firmware; community message playback is reported, while installed firmware/controller versions and music continuation need verification. |
| Existing Sonos system without MA                                                        | **Sonos**.                                                                                                                      | Uses Sonos’s native announcement support; direct playback, optional chime and music restoration still need a hardware test. If MA manages the music, use the MA entity.                                                                                                        |
| Basic local audio renderer without MA                                                   | **DLNA**.                                                                                                                       | Validate with the sound test. Optional resume handles a reusable current item where supported, rather than streaming-service sessions or full queues.                                                                                                                          |

Choose one HomeCall target per physical speaker. When MA manages the music, use its entity and hide the corresponding direct Cast/DLNA/Sonos entry from the card to avoid duplicate announcements. For MA groups, consult its [announcement group behavior](https://www.music-assistant.io/integration/announcements/#group-behaviour).

## Before you start

You need Home Assistant **2026.9 or newer** and FFmpeg with MP3 encoding. For Alexa, use the built-in [Alexa Devices integration](https://www.home-assistant.io/integrations/alexa_devices/) with working `notify.*_speak` entities. Amazon must be able to reach your Home Assistant instance over public HTTPS; Nabu Casa remote access or your own public HTTPS address can provide that connection. Open the recording dashboard through HTTPS and allow microphone access in your browser.

For DLNA, configure the built-in [DLNA Digital Media Renderer integration](https://www.home-assistant.io/integrations/dlna_dmr/) and ensure the speaker can reach HA’s local audio address. A public HTTPS address is not needed for DLNA delivery. The browser still needs HTTPS for microphone access.

For Sonos, configure Home Assistant’s [Sonos integration](https://www.home-assistant.io/integrations/sonos/), then choose speakers under **Sonos speakers**. A sound test is available in each speaker row. HomeCall normally uses `announce: true`. HomeCall uses Sonos AudioClip for [custom announcement volume](docs/configuration.md#custom-announcement-volume) on eligible S2 speakers. Sonos handles music restoration. Direct Sonos hardware playback remains unverified. The community Sonos One SL test used Music Assistant 2.10.6.

For Music Assistant, install and start the [Music Assistant server](https://www.music-assistant.io/), connect your speakers, and configure its [Home Assistant integration](https://www.home-assistant.io/integrations/music_assistant/), then open **HomeCall → Configure → Music Assistant speakers**, add players, select visibility, and save. HomeCall sends recorded MP3s through `music_assistant.play_announcement`; Music Assistant handles playback restoration. Choose the MA entity rather than the underlying DLNA/Sonos entity when music is managed by MA. The JBL Charge 5 Wi-Fi / AirPlay 2 test confirmed audible chime playback, music ducking and volume restoration. A community test on Sonos One SL with MA 2.10.6 confirmed announcement and chime playback, plus resumption of MA-managed music at its previous volume; the recording was reported too loud. Playback behavior depends on the player and protocol; see [Music Assistant configuration and tested scope](docs/configuration.md#music-assistant-announcements).

For Google Cast or Nest, configure HA’s Google Cast integration and add devices under **HomeCall → Configure → Google Cast speakers**. Direct playback interrupts music without automatic restoration. See the [Google Cast guide](docs/google-cast.md) for setup, network requirements, test results and music-continuation options.

HomeCall is a community project. It is not affiliated with Amazon or Home Assistant. Account, region, and Alexa service behavior can affect delivery; validate an announcement with your own devices before relying on it.

For EchoMuse, connect your Dots through Home Assistant’s ESPHome integration, then open **HomeCall → Configure → EchoMuse speakers**, add a Dot, enable visibility and play the sound test. Music Assistant and a public audio address are not required. The EchoMuse controller must reach Home Assistant’s local audio address and any ESPHome transcoding proxy URL. See [EchoMuse setup and limitations](docs/echomuse.md).

For Voice Satellite, set up the [Voice Satellite integration](https://github.com/jxlarrea/voice-satellite-card-integration) and open its card on each kiosk, then open **HomeCall → Configure → Voice Satellite speakers**, add the kiosk, enable visibility and play the sound test. The kiosk's browser downloads the clip from the address it already uses to open Home Assistant; HomeCall's local address is not used. See [Voice Satellite setup and limitations](docs/voice-satellite.md).

## Install

### Marketplace

<!-- ha-marketplace:exclude-start -->

[![Open HomeCall in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=thomasgregg&repository=homecall&category=integration)

On Home Assistant 2026.11 or later, use the button above or search for **HomeCall** under **Settings → Marketplace**.

<!-- ha-marketplace:exclude-end -->

Select **Install**, review the version and confirm. The dashboard card is included. Then [complete setup](#complete-setup).

### Manual

Download `homecall.zip` from the [latest release](https://github.com/thomasgregg/homecall/releases/latest) and extract its contents into `<config>/custom_components/homecall`. Alternatively, copy [`custom_components/homecall`](custom_components/homecall) from the repository to that location. The ZIP includes the built dashboard card. Then [complete setup](#complete-setup).

### Complete setup

1. Restart Home Assistant.
2. Open **Settings → Devices & services → Add integration → HomeCall** if setup has not already opened.
3. Choose **Alexa speakers**, **DLNA speakers**, **Music Assistant**, **Google Cast speakers**, **EchoMuse speakers** or **Voice Satellite speakers**. For Alexa, configure the public HTTPS address and speaker selection. For direct Sonos without Alexa, finish local-only setup through **DLNA speakers**, then add your devices under **Configure → Sonos speakers**. For DLNA, open **Configure → DLNA speakers → Available speakers**, press **Test** beside an online speaker, then confirm **Yes, add speaker** if you heard it.
4. **Optional.** To record from your dashboard, refresh it and [add the HomeCall card](card/docs/configuration.md#getting-started).

## How it works

```mermaid
flowchart TD
    Card[HomeCall Card] -->|Authenticated mono 16-bit PCM WAV + selected targets| API[HomeCall send API]
    API --> Validate[Validate WAV, size and allowed online targets]
    Validate --> Encode[FFmpeg: voice MP3 + optional chime-and-voice MP3]
    Encode --> Store[In-memory variants: separate random tokens, 3-minute expiry]
    Store --> Route{Revalidated targets: concurrent service calls}
    Route -->|Alexa| Notify[Alexa Devices: notify.send_message]
    Notify -->|SSML with public HTTPS audio URL| Amazon[Amazon Alexa service]
    Route -->|Tested DLNA| Play[DLNA DMR: media_player.play_media]
    Play -->|Local audio URL; type music| Speaker[DLNA renderer]
    Route -->|Sonos| SonosService["Sonos: announce: true by default<br/>AudioClip for a custom volume"]
    SonosService -->|Local audio URL| SonosPlayer[Sonos native announcement]
    Route -->|Music Assistant| MAService["music_assistant.play_announcement<br/>announce_volume when enabled"]
    MAService -->|Local audio URL| MAPlayer[Music Assistant managed player]
    Amazon -->|Fetch MP3| Audio[Token-only audio endpoint: no HA login]
    Speaker -->|Fetch MP3| Audio
    SonosPlayer -->|Fetch MP3| Audio
    MAPlayer -->|Fetch MP3 directly or through provider| Audio
    Route -->|Google Cast| CastService[Cast: media_player.play_media]
    CastService -->|Local audio URL; type audio/mpeg| CastPlayer[Google Cast device: direct playback]
    CastPlayer -->|Fetch MP3| Audio
    Route -->|EchoMuse| EchoService["ESPHome: media_player.play_media<br/>announce: true; type audio/mpeg"]
    EchoService -->|Audio URL over ESPHome API| EchoController[EchoMuse controller]
    EchoController -->|Fetch MP3 directly when no proxy is used| Audio
    EchoController -->|Fetch transcoded audio when needed| Proxy[HA ESPHome audio proxy]
    Proxy -->|Fetch source MP3| Audio
    EchoController -->|Decoded audio stream| EchoDot[EchoMuse Dot]
    Route -->|Voice Satellite| SatService["Voice Satellite: media_player.play_media<br/>announce: true; type audio/mpeg"]
    SatService -->|Page-relative audio path| Kiosk[Voice Satellite card in the kiosk browser]
    Kiosk -->|Fetch MP3| Audio
    Store -.->|Clip bytes| Audio
    Audio -->|Count non-HEAD fetches across variants| Receipt[Status API: aggregate fetch count and diagnostics]
    Card -->|Authenticated receipt or diagnostic polling| Receipt
    API -->|Per-target service acceptance, receipt and diagnostics| Card
    Play -.->|If resume enabled: snapshot before service call| Resume[Optional DLNA resume manager]
    Speaker -.->|Playback state events via HA| Resume
    Resume -.->|Attempt previous-item restoration after detected completion| Speaker
```

The voice-only MP3 is always encoded. When the optional HomeCall chime is enabled for any selected target, a second MP3 contains the chime followed by the voice; Google Cast skips this chime by default. Each variant has its own expiring token, and HomeCall selects the variant per target. Music Assistant's own pre-announcement is disabled. Both variants contribute to the same announcement's aggregate fetch count.

Alexa uses the public HTTPS delivery address; DLNA, Sonos, Music Assistant, Google Cast and EchoMuse use the local address. Voice Satellite kiosks fetch the clip from the address their browser already uses for Home Assistant. The audio endpoint requires possession of the random token URL rather than a Home Assistant login. Tokens expire three minutes after clip creation. The bundled card uses authenticated upload and status APIs.

Sonos, Music Assistant and EchoMuse receive native announcement commands; playback continuation is delegated to their integration, provider or firmware and is not guaranteed by HomeCall. Direct Google Cast playback replaces the current media without HomeCall restoration. For EchoMuse, Home Assistant sends the URL through ESPHome to the controller, which decodes audio and streams it to the Dot. When Home Assistant uses its ESPHome transcoding proxy, the controller fetches the proxy URL and the proxy fetches HomeCall's source MP3. The controller must be able to reach the URL it receives; see [EchoMuse delivery](docs/echomuse.md#delivery) and [ESPHome audio proxy support](https://esphome.io/components/media_player/speaker/).

HomeCall's resume manager is used only for DLNA speakers with resume enabled. Before delivery, it captures reusable current media, position and playing/paused state. It attempts restoration only after matching playback events indicate that the announcement started and finished. User interruption, changed media, unavailable players or missing completion events cancel the attempt. It restores the previous item, seeks if supported, and restores a paused state where supported; it does not reconstruct a full queue or streaming-service session.

Service calls are dispatched concurrently, without synchronized playback or a completion acknowledgement. Acceptance means the Home Assistant service call completed successfully. A fetch count means the audio endpoint served a non-HEAD request, possibly from a proxy; it does not prove audible playback, identify every successful speaker, or confirm restoration. Route-specific hardware verification and limitations are listed in the compatibility table above.

## Documentation

| Guide                                      | Covers                                                                |
| ------------------------------------------ | --------------------------------------------------------------------- |
| [Configuration](docs/configuration.md) | Speaker setup, [chimes](docs/configuration.md#announcement-chime), [volume](docs/configuration.md#custom-announcement-volume) and playback |
| [Dashboard card](card/docs/configuration.md) | Recording, room names, speaker selection, sizing and YAML examples |
| [EchoMuse](docs/echomuse.md)               | ESPHome setup, audio delivery and playback limitations                |
| [Voice Satellite](docs/voice-satellite.md) | Browser kiosk setup, HTTPS audio address and playback limitations     |
| [Google Cast / Nest](docs/google-cast.md)  | Cast setup, network requirements, test results and music continuation |
| [API and architecture](docs/api.md)        | Endpoints, limits, audio lifecycle, and module responsibilities       |
| [Troubleshooting](docs/troubleshooting.md) | Missing devices, microphone access, conversion, and delivery          |
| [Privacy and security](SECURITY.md)        | Authentication, audio access, retention, and reporting                |
| [Contributing](CONTRIBUTING.md)            | Development setup, test commands, and release checks                  |
| [Changelog](CHANGELOG.md)                  | Public version history                                                |

## Development

```sh
python3.14 -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
# Install ffmpeg and ffprobe with your operating system's package manager.
ruff check .
ruff format --check .
pytest --cov=custom_components.homecall --cov-report=term-missing
npm ci
npm ci --prefix card
npm run build:card
npm run test:recorder
npm run test:card
npx playwright install chromium webkit
npm run test:browser
npm run test:card:browser
```

Tests import real Home Assistant modules and exercise WAV parsing, real FFmpeg conversion, HTTP handler behavior, settings permissions, device filtering, expiring tokens, and configuration flows. Service calls are mocked so tests do not contact Amazon or announce to real speakers. Audible playback and music handling require route-specific hardware acceptance checks; see the compatibility table for the checks actually performed.

Licensed under [MIT](LICENSE). Built and maintained by [Thomas Gregg](https://github.com/thomasgregg).
