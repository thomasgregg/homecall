![HomeCall. Your voice. Every room. A microphone records a message, then light travels to speakers upstairs and downstairs.](https://raw.githubusercontent.com/thomasgregg/homecall/cad36c115ef9435a81af8bef744e2a828dbd75de/docs/assets/homecall-hero.webp)

[![Latest stable release](https://img.shields.io/github/v/release/thomasgregg/homecall?display_name=tag&sort=semver)](https://github.com/thomasgregg/homecall/releases/latest)
[![Tests](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml/badge.svg)](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml)
[![Home Assistant Marketplace](https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5.svg)](#marketplace)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**HomeCall** turns your existing speakers into a home intercom. Send a voice announcement to one room, several rooms or your entire home, even when you’re away.

With the optional [Home Assistant dashboard card](#dashboard-card), tap the microphone to record and tap again to send.

[Supported speakers](#supported-speakers) · [Installation](#installation) · [Documentation](#documentation)

## Everyday moments

🍝 **Dinner’s ready.** Let everyone know dinner is on the table without shouting upstairs.

🎒 **Time for school.** Send a quick reminder to the kids’ bedrooms while getting breakfast ready.

🚗 **On your way home.** Tell the family you’ll be home in ten minutes, directly from your phone.

🔔 **Someone’s at the door.** Ask someone downstairs to open the door while you’re busy upstairs.

🌿 **A message to the garden.** Let everyone outside know that lunch is ready without leaving the kitchen.

## Key features

- **Your own voice.** Record up to 60 seconds and send or discard the message.
- **No dedicated hardware.** Use your phone, tablet or computer to record and your existing speakers for playback.
- **Multiple rooms.** Send one recording to speakers from different platforms.
- **Away from home.** Send a message from your phone using [secure remote access](https://www.home-assistant.io/docs/configuration/remote/).
- **Optional chime.** Play a two-tone cue or your own short MP3 before a message.
- **Announcement volume.** Set a level for each supported Sonos S2 or Music Assistant player.
- **Music resumption.** Supported players can automatically resume music after an announcement.
- **Delivery feedback.** See which speakers were unavailable and whether the audio was fetched.
- **Short-lived recordings.** Audio links expire after three minutes.

## Supported speakers

| Speaker or device | Home Assistant integration |
| --- | --- |
| **Amazon Echo speakers and displays** | Alexa Devices (requires public HTTPS) |
| **Google Nest and other Cast speakers** | [Google Cast](docs/google-cast.md) |
| **Sonos speakers** | Sonos or Music Assistant |
| **Speakers managed by Music Assistant** | Music Assistant |
| **DLNA speakers** | DLNA Digital Media Renderer |
| **EchoMuse Dots** | [ESPHome](docs/echomuse.md) |
| **Wall tablets and browser kiosks** | [Voice Satellite](docs/voice-satellite.md) |

[Compare chimes, volume controls and music resumption →](docs/speaker-compatibility.md)

## Dashboard card

Choose speakers before each message or give each room its own microphone. Set names and recipients in the visual editor, available in English and German. No YAML or custom CSS required.

[![Tap the Living room microphone to record. A waveform and countdown appear. Tap again to send and see the check mark.](card/docs/assets/ui-send.webp)](card/docs/configuration.md#one-card-per-room)

**[Dashboard card guide →](card/docs/configuration.md)**

## Speaker configuration

Choose which speakers appear on the dashboard, test them individually and adjust playback options in Home Assistant.

[![HomeCall settings overview and expanded DLNA speaker options](docs/assets/ui-configuration.svg)](docs/assets/ui-configuration.svg)

**[Speaker configuration guide →](docs/configuration.md)**

## Before you start

You’ll need **Home Assistant 2026.9 or later** and a compatible speaker.

To record in a browser or the Companion App, open the dashboard using your [Home Assistant Link](https://www.home-assistant.io/docs/configuration/remote/) address or another trusted HTTPS address, then allow microphone access. [Microphone setup and troubleshooting](card/docs/troubleshooting.md#microphone-access-fails)

## Installation

### Marketplace

<!-- ha-marketplace:exclude-start -->

[![Open HomeCall in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=thomasgregg&repository=homecall&category=integration)

On Home Assistant 2026.11 or later, use the button above or find **HomeCall** under **Settings → Marketplace**.

<!-- ha-marketplace:exclude-end -->

Select **Install**, confirm the version and [complete setup](#complete-setup). The dashboard card is included.

### Manual

Extract `homecall.zip` from the [latest release](https://github.com/thomasgregg/homecall/releases/latest) into `<config>/custom_components/homecall`.

### Complete setup

1. Restart Home Assistant.
2. If setup doesn’t open, go to **Settings → Devices & services → Add integration → HomeCall**.
3. [Set up your speakers](docs/speaker-compatibility.md#speaker-setup) and send a test message.
4. Optionally, refresh your dashboard and [add the HomeCall card](card/docs/configuration.md#getting-started).

## How it works

**Before you send**, the recording stays in memory on your device. Tap **Discard** to clear it without uploading anything.

**When you send**, HomeCall converts the recording to MP3 and gives each selected speaker a temporary link. Speakers fetch the audio independently, so playback may start at slightly different times.

HomeCall removes temporary files after conversion and keeps the MP3 in memory for up to three minutes. If you send to an Alexa device, Amazon also receives the recording.

[Audio delivery and API](docs/api.md#how-it-works) · [Privacy and security](SECURITY.md)

## Documentation

[Announcement chimes](docs/configuration.md#announcement-chime) · [Custom volume](docs/configuration.md#custom-announcement-volume) · [Google Cast and Nest](docs/google-cast.md) · [Troubleshooting](docs/troubleshooting.md) · [Changelog](CHANGELOG.md)

## Development

[Contributing and running tests](CONTRIBUTING.md#setup-and-checks)

---

⭐ **Enjoying HomeCall?** [Star the project on GitHub](https://github.com/thomasgregg/homecall) to help other Home Assistant users discover it.

HomeCall is an independent community project by [Thomas Gregg](https://github.com/thomasgregg), licensed under the [MIT License](LICENSE).
