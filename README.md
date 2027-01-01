![HomeCall. Your voice. Every room. A blue microphone connects to speakers throughout the house.](https://raw.githubusercontent.com/thomasgregg/homecall/de2db8d8ef2ce356eb811b3c9351bd7ba812bfec/docs/assets/homecall-hero.webp)

[![Latest stable release](https://img.shields.io/github/v/release/thomasgregg/homecall?display_name=tag&sort=semver)](https://github.com/thomasgregg/homecall/releases/latest)
[![Tests](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml/badge.svg)](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml)
[![Home Assistant Marketplace](https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5.svg)](#marketplace)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**HomeCall** is a Home Assistant integration for sending voice announcements to your speakers. With the optional [dashboard card](#dashboard-card), you can record “Dinner’s ready” once and play it in the kitchen, upstairs or throughout the house.

[Supported speakers](#supported-speakers) · [Installation](#installation) · [Documentation](#documentation)

## Why HomeCall

- **Your own voice.** Record up to 60 seconds. Tap the microphone again to send immediately, or discard and start over.
- **Multiple rooms.** Send one recording to speakers from different platforms.
- **Away from home.** Send a message from your phone using [secure remote access](https://www.home-assistant.io/docs/configuration/remote/).
- **Optional chime.** Play a two-tone cue or your own short MP3 before a message.
- **Announcement volume.** Set a level for each supported Sonos S2 or Music Assistant player.
- **Delivery feedback.** See which speakers were unavailable and whether the audio was fetched.
- **Short-lived recordings.** HomeCall keeps audio in memory. Links expire after three minutes.

## Supported speakers

HomeCall users have confirmed voice announcements on these devices.

| Speaker or device | Home Assistant integration |
| --- | --- |
| **Amazon Echo Show** | Alexa Devices (requires public HTTPS) |
| **Google Nest speakers** | [Google Cast](docs/google-cast.md) |
| **Sonos One SL** | Music Assistant |
| **EchoMuse Dots** | [ESPHome](docs/echomuse.md) |
| **Wall tablets running HA WinKiosk** | [Voice Satellite](docs/voice-satellite.md) |

Other Echo, Cast, Music Assistant and Voice Satellite devices may also work. Support varies by model.

**Still being tested.** Direct Sonos playback and DLNA voice announcements need hardware confirmation. A JBL Charge 5 Wi-Fi played the DLNA test tone.

[See tested models, music resumption and volume controls →](docs/speaker-compatibility.md)

## Dashboard card

Choose speakers before each message or give each room its own microphone. Set names and recipients in the visual editor, available in English and German. No YAML or custom CSS required.

[![The Living room card is recording with 47 seconds left. Kitchen and Outside are ready.](card/docs/assets/ui-rooms.png)](card/docs/configuration.md#one-card-per-room)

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

HomeCall converts your recording to MP3 and sends each selected speaker a temporary link. Speakers fetch the audio independently, so playback may start at slightly different times.

[Audio delivery and API](docs/api.md#how-it-works) · [Privacy and security](SECURITY.md)

## Documentation

[Announcement chimes](docs/configuration.md#announcement-chime) · [Custom volume](docs/configuration.md#custom-announcement-volume) · [Google Cast and Nest](docs/google-cast.md) · [Troubleshooting](docs/troubleshooting.md) · [Changelog](CHANGELOG.md)

## Development

[Contributing and running tests](CONTRIBUTING.md#setup-and-checks) · [Request speaker support](https://github.com/thomasgregg/homecall/issues)

HomeCall is an independent community project by [Thomas Gregg](https://github.com/thomasgregg), licensed under the [MIT License](LICENSE).
