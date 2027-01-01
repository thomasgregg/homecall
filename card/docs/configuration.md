# HomeCall dashboard card

[HomeCall](../../README.md) · [Speaker setup](../../docs/configuration.md) · [Troubleshooting](troubleshooting.md)

Give each room its own microphone or choose speakers before you record. The card comes with the HomeCall integration.

![The Living room card is recording with 47 seconds left. Kitchen and Outside are ready.](assets/ui-rooms.png)

[Getting started](#getting-started) · [Recording](#recording-and-delivery) · [Speaker selection](#speaker-selection) · [Appearance](#one-card-per-room) · [Sizing](#sections-sizing) · [YAML](#card-configuration)

## Getting started

1. [Install HomeCall](../../README.md#marketplace) and configure your speakers. If you already have the integration, update it through **Settings → Marketplace**, restart Home Assistant and refresh your dashboard.
2. Open the dashboard over **HTTPS** in your browser or the Companion App. Use your Home Assistant Link URL or another trusted HTTPS address and allow microphone access. [Check your connection](troubleshooting.md#microphone-access-fails) if recording only works away from home.
3. Edit the dashboard, choose **Add card** and search for **HomeCall**. Choose your [default recipients](#speaker-selection) and save.

HomeCall registers the card automatically on dashboards with UI-managed resources. For YAML-managed resources, register `/homecall-assets/homecall-card.js` as a JavaScript module.

## Recording and delivery

![The blue microphone is ready. During recording the microphone turns red and a waveform and countdown appear.](assets/ui-states.png)

1. Choose your speakers if the picker is visible.
2. Tap the **blue microphone**. Allow microphone access if prompted. Wait for the spinner to disappear.
3. Start speaking when the microphone turns red and the recording ring appears. The timer counts down from **1:00**.
4. Tap the microphone again to **send** immediately, or tap **Discard** to start over with the same speakers.

At **0:00**, recording stops and a **Send** icon appears. HomeCall waits for you to send or discard the message. There is no playback preview before sending. HomeCall ignores the old `preview_before_send` setting.

After Home Assistant accepts the request for all selected speakers, a check mark appears and the card resets after five seconds. Acceptance means Home Assistant completed the service call. An audio-fetch receipt means a device retrieved the audio. Neither confirms audible playback.

### When a speaker is unavailable

Open the amber warning to see which speakers will be skipped. Available speakers still receive the announcement. After a partial delivery, tapping the microphone starts a new recording. A failed send offers **Retry**. Warnings and errors remain visible until you take action, even with diagnostics off.

## Native editor

### Speaker selection

Under **Default recipients**, choose **All allowed devices** or **Custom selection**. Select one route per physical speaker to avoid duplicate announcements.

![Two-row cards with fixed recipients on the left and a speaker picker on the right](assets/ui-named-picker.png)

- **Fixed recipients.** Choose the destination speakers and turn off **Appearance → Show speaker selection**. Check your selection before hiding the picker.
- **Choose speakers for each message.** Leave the picker on. Tap the speaker icon or current selection to change rooms before recording. The card remembers your selection between recordings. A name like **Intercom** works well because the label stays the same when you change speakers.

![Compact one-row cards and an open speaker picker showing availability and selected speakers](assets/ui-layouts.png)

The picker shows each speaker’s name, area and availability. It adds the integration when needed and the entity ID if two entries still look alike. Unavailable speakers can remain in saved defaults. If a speaker comes back online, select it again or use **Select all** to choose all currently available speakers and clear the skipped-speaker warning.

### One card per room

1. Edit the HomeCall card. Under **Default recipients**, choose **Custom selection** and select the speaker or group for the room.
2. Open **Appearance**. Enter a name such as **Kitchen** and turn off **Show speaker selection**.
3. In a Sections dashboard, use **Layout → Fit height to content** or choose at least two rows.
4. Save and leave dashboard edit mode to check the final size. The editor preview can be a different width.

![Home Assistant card editor with Kitchen entered under Appearance, speaker selection off and a live card preview](assets/ui-named-editor.png)

The **Name** field only changes the label. It leaves entity names and recipients alone. If you duplicate a card for another room, change **both the name and the recipients**. Clear the name to restore the original layout.

## Sections sizing

| Layout         | Recommended size   | Minimum height with default spacing |
| -------------- | ------------------ | ----------------------------------- |
| Without a name | 6 columns × 1 row  | 56 px                               |
| With a name    | 6 columns × 2 rows | 120 px                              |

In a **Sections** dashboard, choose **Layout → Fit height to content** to let the height follow the name. If your card is fixed at one row, choose at least two rows when adding a name. Manually selected larger sizes are preserved.

![Kitchen at the same width in two, three and four rows. The microphone reaches its width limit at three rows.](assets/ui-named-sizes.png)

The microphone grows with the available height and width. In this example, three rows already use the available width after allowing for the countdown and discard button. A fourth row adds space above and below the controls. Widen the card if you want a larger microphone.

## Layout rules

### With a name

The name sits below the microphone in the same typography as Home Assistant’s Button card. It stays on one line at the same font size. If the name ends in an ellipsis, hover over it to see the full text or choose a shorter label for touchscreens.

The speaker icon stays in the upper corner when enabled. The countdown and discard button line up with the microphone while recording. The label stays visible in place of action captions such as **Speak now**. Button tooltips and accessible labels still describe the current action.

### Without a name

A one-row card keeps the microphone in the center and fits the countdown and speaker control beside it. Taller cards can show captions such as **Speak now** when space permits. The microphone stays the same size as recording starts.

## Card configuration

All everyday settings are available in the visual editor. For YAML dashboards, use the following options.

| Option                   | Default                                              | What it does                                                            |
| ------------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `type`                   | Required                                             | Use `custom:homecall-card`.                                             |
| `name`                   | Empty                                                | Shows a single line of text below the microphone.                       |
| `show_speaker_selection` | `true`                                               | Lets you change recipients from the card.                               |
| `default_targets`        | Integration defaults, otherwise all allowed speakers | Sets the initial list of recipients. An empty list (`[]`) selects none. |
| `show_diagnostics`       | `false`                                              | Adds capture and delivery timings to the status panel.                  |
| `grid_options`           | 6 columns, 1 row without a name or 2 with a name     | Controls size in Sections. Masonry ignores this setting.                |

Only speakers configured in HomeCall can receive messages. Use `notify.*_speak` for Alexa, `assist_satellite.*` for Voice Satellite and `media_player.*` for the other supported speaker types. Replace the example IDs with your own.

### One kitchen speaker

```yaml
type: custom:homecall-card
name: Kitchen
default_targets:
  - media_player.kitchen
show_speaker_selection: false
grid_options:
  columns: 6
  rows: 3
```

Omit `grid_options` to use the recommended size on a new card.

### Two speakers on a compact card

```yaml
type: custom:homecall-card
show_speaker_selection: false
default_targets:
  - notify.kitchen_speak
  - notify.living_room_speak
grid_options:
  columns: 6
  rows: 1
```

## Recording states

| State     | Visible action                                                                 | Behavior                                                      |
| --------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Ready     | Blue microphone, **Start microphone** on unnamed cards with room for a caption | Starts microphone preparation                                 |
| Starting  | Immediate spinner; no recording ring, dot, or timer                            | Acquires the microphone and waits for the first input samples |
| Recording | Red microphone, ring, waveform, dot, and timer                                 | Captures up to 60 seconds; tap to send                        |
| Stopping  | Busy action                                                                    | Flushes final samples before releasing the microphone         |
| Recorded  | Blue send icon                                                                 | At the limit, waits for explicit send                         |
| Sending   | Busy action                                                                    | Uploads audio and awaits acceptance                           |
| Sent      | Check on full acceptance; microphone on partial delivery                       | Full acceptance resets after 5 seconds; partial keeps details |
| Error     | Retry                                                                          | Detailed status explains the failure                          |

The integration handles [announcement chimes](../../docs/configuration.md#announcement-chime) and [custom volume](../../docs/configuration.md#custom-announcement-volume). These settings apply to the speakers you choose in the card.

## Troubleshooting

If the editor looks outdated, refresh every open dashboard tab. In the Companion app, reset the frontend cache if needed. For timing details, enable **Troubleshooting → Show diagnostics** in the card editor.

[Card names and sizing](troubleshooting.md#card-names-and-sizing) · [Microphone access](troubleshooting.md#microphone-access-fails) · [Playback issues](troubleshooting.md#request-accepted-but-audio-did-not-play) · [Card architecture and tests](architecture.md)
