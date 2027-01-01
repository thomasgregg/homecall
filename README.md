![HomeCall. Your voice. Every room. A blue microphone connects to speakers throughout the house.](https://raw.githubusercontent.com/thomasgregg/homecall/de2db8d8ef2ce356eb811b3c9351bd7ba812bfec/docs/assets/homecall-hero.webp)

[![Tests](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml/badge.svg)](https://github.com/thomasgregg/homecall/actions/workflows/ci.yml) [![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**HomeCall** is a Home Assistant integration for sending voice announcements to your speakers. With the optional [dashboard card](#dashboard-card), you can record “Dinner’s ready” once and play it in the kitchen, upstairs or throughout the house.

[Speaker compatibility](#speaker-compatibility) · [Installation](#installation) · [Documentation](#documentation)

## Why HomeCall

- Record up to a minute and choose when to send it.
- Combine speakers from different platforms in one announcement.
- HomeCall holds recordings in memory. Audio links expire after three minutes.

## Dashboard card

Choose speakers before each message or give each room its own microphone. Set names and recipients in the visual editor, available in English and German. No YAML or custom CSS required.

[![The Living room card is recording with 47 seconds left. Kitchen and Outside are ready.](card/docs/assets/ui-rooms.png)](card/docs/configuration.md#one-card-per-room)

**[Dashboard card guide →](card/docs/configuration.md)**

## Speaker configuration

Choose which speakers appear on the dashboard, test them individually and adjust playback options in Home Assistant.

[![HomeCall settings overview and expanded DLNA speaker options](docs/assets/ui-configuration.svg)](docs/assets/ui-configuration.svg)

**[Speaker configuration guide →](docs/configuration.md)**

## Speaker compatibility

You can mix the speaker types below. If a speaker appears twice, select it only once to avoid duplicate announcements.

[Compare playback, chimes, volume and music resumption on tested devices](docs/speaker-compatibility.md)

### Which setup should I use?

| Your setup | What to use |
| --- | --- |
| Resume music after a message | **Music Assistant** when it manages the music. Test your player first. |
| Echo speakers | **Alexa Devices** with a publicly reachable HTTPS address. |
| Nest or other Cast speakers | **Google Cast** for direct playback. It interrupts music without resuming it. |
| Sonos without Music Assistant | **Sonos** for native announcements. Direct playback still needs hardware testing. |
| Other network speakers | **DLNA** after a successful sound test. |
| EchoMuse Dots or wall tablets | [EchoMuse](docs/echomuse.md) for Dots or [Voice Satellite](docs/voice-satellite.md) for kiosks. |

## Before you start

You’ll need Home Assistant **2026.9 or later**, FFmpeg with MP3 encoding and a compatible speaker. To record from the dashboard, use HTTPS and allow microphone access.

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
