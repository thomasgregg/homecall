# Speaker compatibility

[Back to HomeCall](../README.md) · [Choosing a setup](#which-setup-should-i-use) · [Speaker setup](#speaker-setup) · [Configuration](configuration.md)

## Tested devices and features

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

A dash means HomeCall uses the route’s usual volume behavior. Music Assistant applies its player settings and limits. [Volume setup and tested hardware](configuration.md#custom-announcement-volume)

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

## Speaker setup

You need Home Assistant **2026.9 or later**. Home Assistant OS and Home Assistant Container [already include FFmpeg](https://www.home-assistant.io/integrations/ffmpeg/). On custom installations, check that `ffmpeg` is available with the `libmp3lame` encoder.

For [dashboard recording](../card/docs/troubleshooting.md#microphone-access-fails), use a trusted HTTPS address and allow microphone access. Local speaker playback can use a separate HTTP address.

For Alexa, set up the [Alexa Devices integration](https://www.home-assistant.io/integrations/alexa_devices/) with working `notify.*_speak` entities. Amazon must be able to fetch recordings over public HTTPS. Use Home Assistant Link remote access or your own public HTTPS address.

For DLNA, configure the built-in [DLNA Digital Media Renderer integration](https://www.home-assistant.io/integrations/dlna_dmr/) and ensure the speaker can reach HA’s local audio address. In **HomeCall → Configure → DLNA speakers → Available speakers**, select **Test** and confirm **Yes, add speaker** only if you heard the tone. A public HTTPS address is not needed for DLNA delivery. The browser still needs HTTPS for microphone access.

For Sonos, configure Home Assistant’s [Sonos integration](https://www.home-assistant.io/integrations/sonos/). If you are setting up HomeCall without Alexa, complete local setup through **DLNA speakers**. Then choose speakers under **HomeCall → Configure → Sonos speakers**. A sound test is available in each speaker row. HomeCall normally uses `announce: true`. HomeCall uses Sonos AudioClip for [custom announcement volume](configuration.md#custom-announcement-volume) on eligible S2 speakers. Sonos handles music restoration. Direct Sonos hardware playback remains unverified. The community Sonos One SL test used Music Assistant 2.10.6.

For Music Assistant, install and start the [Music Assistant server](https://www.music-assistant.io/), connect your speakers, and configure its [Home Assistant integration](https://www.home-assistant.io/integrations/music_assistant/), then open **HomeCall → Configure → Music Assistant speakers**, add players, select visibility, and save. HomeCall sends recorded MP3s through `music_assistant.play_announcement`; Music Assistant handles playback restoration. Choose the MA entity rather than the underlying DLNA/Sonos entity when music is managed by MA. The JBL Charge 5 Wi-Fi / AirPlay 2 test confirmed audible chime playback, music ducking and volume restoration. A community test on Sonos One SL with MA 2.10.6 confirmed announcement and chime playback, plus resumption of MA-managed music at its previous volume; the recording was reported too loud. Playback behavior depends on the player and protocol; see [Music Assistant configuration and tested scope](configuration.md#music-assistant-announcements).

For Google Cast or Nest, configure HA’s Google Cast integration and add devices under **HomeCall → Configure → Google Cast speakers**. Direct playback interrupts music without automatic restoration. See the [Google Cast guide](google-cast.md) for setup, network requirements, test results and music-continuation options.

For EchoMuse, connect your Dots through Home Assistant’s ESPHome integration, then open **HomeCall → Configure → EchoMuse speakers**, add a Dot, enable visibility and play the sound test. Music Assistant and a public audio address are not required. The EchoMuse controller must reach Home Assistant’s local audio address and any ESPHome transcoding proxy URL. See [EchoMuse setup and limitations](echomuse.md).

For Voice Satellite, set up the [Voice Satellite integration](https://github.com/jxlarrea/voice-satellite-card-integration) and open its card on each kiosk, then open **HomeCall → Configure → Voice Satellite speakers**, add the kiosk, enable visibility and play the sound test. The kiosk's browser downloads the clip from the address it already uses to open Home Assistant; HomeCall's local address is not used. See [Voice Satellite setup and limitations](voice-satellite.md).

HomeCall is an independent community project with no affiliation to Amazon or Home Assistant. Alexa behavior can vary by account and region. Test announcements on your own devices before relying on them.
