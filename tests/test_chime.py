"""Global cue defaults, mixed delivery, expiry/privacy and complete audio."""

import array
import asyncio
import io
import json
import subprocess
import time
import wave
from unittest.mock import Mock

import pytest
from aiohttp import web
from homeassistant.components.media_source.const import DATA_LOCAL_SOURCE
from homeassistant.components.media_source.local_source import async_get_media_source

from custom_components.homecall.audio import (
    CHIME_FILE,
    TEST_TONE_DURATION,
    async_custom_chime,
    chime_duration,
    convert_wav,
)
from custom_components.homecall.audio import (
    test_audio as encode_test_audio,
)
from custom_components.homecall.const import DOMAIN
from custom_components.homecall.helpers import settings
from custom_components.homecall.views import (
    AudioView,
    SettingsView,
    SpeakerTestView,
    StatusView,
    UploadView,
)


def test_defaults(entry):
    assert settings(entry)["announcement_chime"] is False
    assert settings(entry)["skip_cast_chime"] is True
    assert settings(entry)["custom_chime"] is None


@pytest.fixture
async def local_chime(hass, tmp_path):
    root = tmp_path / "My media"
    root.mkdir()
    (root / "Chimes").mkdir()
    path = root / "Chimes" / "soft bell.MP3"
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            "sine=frequency=700:duration=0.42",
            "-f",
            "mp3",
            str(path),
        ],
        check=True,
        timeout=10,
    )
    hass.config.media_dirs = {"media": str(root)}
    hass.config.top_level_components = {"media_source"}
    hass.data[DATA_LOCAL_SOURCE] = await async_get_media_source(hass)
    return path, "media-source://media_source/media/Chimes/soft bell.MP3"


async def test_save_local_mp3_disable_preserve_and_reset(
    hass, entry, devices, http_request, local_chime
):
    path, media_id = local_chime
    hass.config_entries.async_update_entry.side_effect = lambda entry, *, options: setattr(
        entry, "options", options
    )
    payload = {"page": "announcements", "announcement_chime": True, "skip_cast_chime": True}
    view = SettingsView(hass)
    saved = await view.post(http_request({**payload, "custom_chime": media_id}))
    assert saved.status == 200
    assert json.loads(saved.body)["custom_chime"] == media_id
    assert json.loads(saved.body)["custom_chime_unavailable"] is False
    path.unlink()
    assert json.loads((await view.get(http_request())).body)["custom_chime_unavailable"] is True
    # Older settings clients can change the toggle without removing a configured sound.
    await view.post(http_request({**payload, "announcement_chime": False}))
    assert entry.options["custom_chime"] == media_id
    assert json.loads((await view.get(http_request())).body)["custom_chime_unavailable"] is False
    await view.post(http_request({**payload, "custom_chime": None}))
    assert entry.options["custom_chime"] is None


@pytest.mark.parametrize(
    "selection",
    [
        "https://example.com/sound.mp3",
        "media-source://radio_browser/stream.mp3",
        "media-source://media_source/media/absent.mp3",
        "media-source://media_source/media/../outside.mp3",
        "media-source://media_source/media/outside-link.mp3",
        "media-source://media_source/media/invalid.mp3",
        "media-source://media_source/media/long.mp3",
        "media-source://media_source/media/large.mp3",
    ],
)
async def test_invalid_custom_chime_does_not_save(
    hass, http_request, devices, local_chime, wav_bytes, selection
):
    path, _ = local_chime
    root = path.parents[1]
    if selection.endswith("outside-link.mp3"):
        outside = root.parent / "outside.mp3"
        outside.write_bytes(path.read_bytes())
        (root / "outside-link.mp3").symlink_to(outside)
    if selection.endswith("invalid.mp3"):
        (root / "invalid.mp3").write_bytes(wav_bytes())
    if selection.endswith("long.mp3"):
        (root / "long.mp3").write_bytes(convert_wav(wav_bytes(11)))
    if selection.endswith("large.mp3"):
        (root / "large.mp3").write_bytes(b"0" * (2 * 1024 * 1024 + 1))
    response = await SettingsView(hass).post(
        http_request(
            {
                "page": "announcements",
                "announcement_chime": True,
                "skip_cast_chime": True,
                "custom_chime": selection,
            }
        )
    )
    assert response.status == 400
    assert json.loads(response.body)["error"] == "invalid_custom_chime"
    hass.config_entries.async_update_entry.assert_not_called()


@pytest.mark.parametrize("available", [True, False])
async def test_custom_chime_is_prepended_and_counted_in_dlna_duration(
    hass, entry, http_request, local_chime, wav_bytes, monkeypatch, available
):
    path, media_id = local_chime
    _, expected_duration = await async_custom_chime(hass, media_id)
    if not available:
        path.unlink()
        expected_duration = chime_duration()
    speaker = {"entity_id": "media_player.dlna", "transport": "dlna", "available": True}
    entry.options = {
        "announcement_chime": True,
        "custom_chime": media_id,
        "resume_dlna": [speaker["entity_id"]],
    }
    monkeypatch.setattr("custom_components.homecall.views.allowed_targets", lambda h, e: [speaker])
    monkeypatch.setattr("custom_components.homecall.views.dlna_candidates", lambda h: [speaker])
    monkeypatch.setattr("custom_components.homecall.views.local_url", lambda h, e: "http://ha:8123")
    monkeypatch.setattr(UploadView, "context", lambda self, r: None)
    manager = hass.data[DOMAIN]["resume_manager"] = Mock()
    response = await UploadView(hass).post(
        http_request(targets=[speaker["entity_id"]], body=wav_bytes())
    )
    assert response.status == 200
    hass.services.async_call.assert_awaited_once()
    assert manager.prepare.call_args.args[2] == pytest.approx(1 + expected_duration, abs=0.015)
    url = hass.services.async_call.call_args.args[2]["media_content_id"]
    token = url.rsplit("/", 1)[1].removesuffix(".mp3")
    sent = (await AudioView(hass).get(http_request(), token)).body
    if not available:
        assert sent == convert_wav(wav_bytes(), True)
    else:
        pcm = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "s16le", "pipe:1"],
            input=sent,
            capture_output=True,
            check=True,
            timeout=10,
        ).stdout
        samples = array.array("h", pcm)
        assert len(samples) / 24000 == pytest.approx(1.42, abs=0.1)
        assert max(abs(sample) for sample in samples[:9600]) > 1000
        assert max(abs(sample) for sample in samples[-12000:]) < 20


async def test_save_chime_preserves_speakers_and_connection(hass, entry, devices, http_request):
    entry.options = {
        "default_targets": ["notify.kitchen_speak"],
        "resume_dlna": ["media_player.jbl"],
    }
    response = await SettingsView(hass).post(
        http_request(
            {
                "page": "announcements",
                "announcement_chime": True,
                "skip_cast_chime": False,
            }
        )
    )
    values = json.loads(response.body)
    assert values["announcement_chime"] is True
    assert values["skip_cast_chime"] is False
    assert values["public_url"] == "https://ha.example.com"
    assert values["default_targets"] == ["notify.kitchen_speak"]
    assert values["resume_dlna"] == ["media_player.jbl"]


@pytest.mark.parametrize("value", [None, "false", 0, []])
@pytest.mark.parametrize("key", ["announcement_chime", "skip_cast_chime"])
async def test_chime_settings_require_booleans(hass, devices, http_request, key, value):
    payload = {"page": "announcements", "announcement_chime": False, "skip_cast_chime": True}
    payload[key] = value
    with pytest.raises(web.HTTPBadRequest):
        await SettingsView(hass).post(http_request(payload))
    hass.config_entries.async_update_entry.assert_not_called()


@pytest.mark.parametrize("enabled,skip_cast", [(False, True), (True, True), (True, False)])
async def test_mixed_broadcast_has_one_playback_per_route(
    hass, entry, http_request, devices, wav_bytes, monkeypatch, enabled, skip_cast
):
    candidates = [
        {"entity_id": "media_player." + route, "name": route, "transport": route, "available": True}
        for route in ("dlna", "sonos", "music_assistant", "cast", "echomuse")
    ]
    recipients = [devices[0], *candidates]
    entry.options = {
        "announcement_chime": enabled,
        "skip_cast_chime": skip_cast,
        "resume_dlna": ["media_player.dlna"],
    }
    monkeypatch.setattr("custom_components.homecall.views.allowed_targets", lambda h, e: recipients)
    monkeypatch.setattr("custom_components.homecall.views.dlna_candidates", lambda h: candidates)
    monkeypatch.setattr(UploadView, "context", lambda self, r: None)
    monkeypatch.setattr(
        "custom_components.homecall.views.convert_wav",
        lambda data, prepend=False, cue=None: b"chime-and-voice" if prepend else b"voice",
    )
    monkeypatch.setattr("custom_components.homecall.audio.chime_duration", lambda: 3.0)
    from unittest.mock import Mock

    manager = Mock()
    hass.data[DOMAIN]["resume_manager"] = manager
    response = await UploadView(hass).post(
        http_request(targets=[r["entity_id"] for r in recipients], body=wav_bytes())
    )
    assert response.status == 200
    result = json.loads(response.body)
    assert len(hass.services.async_call.call_args_list) == len(recipients)
    clips = hass.data[DOMAIN]["clips"]
    assert len(clips) == (2 if enabled else 1)
    for call in hass.services.async_call.call_args_list:
        domain, service, data = call.args
        entity = data["entity_id"]
        url = data.get("url", data.get("media_content_id", data.get("message")))
        token = next(token for token in clips if token in url)
        receives_chime = enabled and not (skip_cast and entity == "media_player.cast")
        assert clips[token][1] == (b"chime-and-voice" if receives_chime else b"voice")
        if entity == "media_player.music_assistant":
            assert (domain, service) == ("music_assistant", "play_announcement")
            assert data["use_pre_announce"] is False
        if entity in ("media_player.sonos", "media_player.echomuse"):
            assert data["announce"] is True
        if entity.startswith("notify."):
            assert (domain, service) == ("notify", "send_message")
    assert manager.prepare.call_args.args[2] == (4.0 if enabled else 1.0)
    # Both variants are short-lived and fetch counters combine without exposing URLs.
    for token in clips:
        await AudioView(hass).get(http_request(), token)
        assert clips[token][0] > time.monotonic()
        assert token not in json.dumps(result["diagnostics"])
    request = http_request()
    request.query["receipt"] = result["receipt"]
    assert json.loads((await StatusView(hass).get(request)).body)["audio_fetches"] == len(clips)


@pytest.mark.parametrize("reload", [False, True])
async def test_unload_during_second_encoding_does_not_publish_variants(
    hass, entry, devices, http_request, wav_bytes, monkeypatch, reload
):
    entry.options = {"announcement_chime": True}
    encoder = Mock(return_value=b"audio")
    monkeypatch.setattr("custom_components.homecall.views.convert_wav", encoder)
    blocked, proceed = asyncio.Event(), asyncio.Event()
    executor = hass.async_add_executor_job

    async def delayed(fn, *args):
        if fn is encoder and len(args) > 1:
            blocked.set()
            await proceed.wait()
        return await executor(fn, *args)

    hass.async_add_executor_job = delayed
    task = asyncio.create_task(
        UploadView(hass).post(http_request(targets=["notify.kitchen_speak"], body=wav_bytes()))
    )
    await asyncio.wait_for(blocked.wait(), timeout=2)
    store = hass.data[DOMAIN]
    if reload:
        store["generation"] = 1
    else:
        store.pop("entry")
    proceed.set()
    assert (await task).status == 503
    assert not store["clips"]
    hass.services.async_call.assert_not_awaited()


def test_full_length_voice_survives_chime_and_resampling(tmp_path):
    import array
    import math

    rate = 48000
    samples = array.array(
        "h", (int(6000 * math.sin(2 * math.pi * 1000 * i / rate)) for i in range(rate * 60))
    )
    data = io.BytesIO()
    with wave.open(data, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(rate)
        wav.writeframes(samples.tobytes())
    output = tmp_path / "combined.mp3"
    output.write_bytes(convert_wav(data.getvalue(), True))
    decoded = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(output),
            "-f",
            "s16le",
            "-ac",
            "1",
            "-ar",
            "24000",
            "pipe:1",
        ],
        check=True,
        capture_output=True,
    ).stdout
    pcm = array.array("h", decoded)
    expected = chime_duration() + 60
    assert len(pcm) / 24000 == pytest.approx(expected, abs=0.1)
    # The final half-second of voice remains audible, after the 60-second mark.
    tail = pcm[int((expected - 0.7) * 24000) : int((expected - 0.2) * 24000)]
    assert max(abs(v) for v in tail) > 4000
    assert CHIME_FILE.is_file()


async def test_cast_only_skip_does_not_encode_or_store_a_chime(
    hass, entry, devices, http_request, wav_bytes, monkeypatch
):
    from unittest.mock import Mock

    entry.options = {"announcement_chime": True}
    cast = {"entity_id": "media_player.cast", "transport": "cast", "available": True}
    monkeypatch.setattr("custom_components.homecall.views.allowed_targets", lambda h, e: [cast])
    monkeypatch.setattr("custom_components.homecall.views.dlna_candidates", lambda h: [cast])
    monkeypatch.setattr(UploadView, "context", lambda self, r: None)
    encoder = Mock(return_value=b"voice")
    monkeypatch.setattr("custom_components.homecall.views.convert_wav", encoder)
    response = await UploadView(hass).post(
        http_request(targets=[cast["entity_id"]], body=wav_bytes())
    )
    assert response.status == 200
    encoder.assert_called_once_with(wav_bytes())
    assert len(hass.data[DOMAIN]["clips"]) == 1


async def test_capacity_reserves_both_variants_before_publishing(
    hass, entry, devices, http_request, wav_bytes, monkeypatch
):
    entry.options = {"announcement_chime": True}
    monkeypatch.setattr("custom_components.homecall.views.convert_wav", lambda *args: b"audio")
    store = hass.data[DOMAIN]
    for index in range(19):
        store["clips"][str(index)] = [time.monotonic() + 100, b"audio", 0]
    response = await UploadView(hass).post(
        http_request(targets=["notify.kitchen_speak"], body=wav_bytes())
    )
    assert response.status == 429
    assert len(store["clips"]) == 19
    hass.services.async_call.assert_not_awaited()


async def test_failed_chime_encoding_does_not_send_voice_without_cue(
    hass, entry, devices, http_request, wav_bytes, monkeypatch
):
    entry.options = {"announcement_chime": True}

    def encoder(data, prepend=False, cue=None):
        if prepend:
            raise OSError("missing asset")
        return b"voice"

    monkeypatch.setattr("custom_components.homecall.views.convert_wav", encoder)
    response = await UploadView(hass).post(
        http_request(targets=["notify.kitchen_speak"], body=wav_bytes())
    )
    assert response.status == 500
    assert not hass.data[DOMAIN]["clips"]
    hass.services.async_call.assert_not_awaited()


@pytest.mark.parametrize(
    ("transport", "enabled", "skip_cast", "cue_selection", "expected_cue"),
    [
        ("dlna", True, True, "built-in", "built-in"),
        ("music_assistant", True, True, "custom", "custom"),
        ("music_assistant", True, True, "missing", "built-in"),
        ("music_assistant", False, True, "custom", None),
        ("cast", True, True, "custom", None),
        ("cast", True, False, "custom", "custom"),
    ],
)
async def test_speaker_test_follows_announcement_chime_settings(
    hass,
    entry,
    devices,
    http_request,
    local_chime,
    monkeypatch,
    transport,
    enabled,
    skip_cast,
    cue_selection,
    expected_cue,
):
    path, media_id = local_chime
    speaker = {"entity_id": "media_player.speaker", "transport": transport, "available": True}
    entry.options = {
        "announcement_chime": enabled,
        "skip_cast_chime": skip_cast,
        "custom_chime": None if cue_selection == "built-in" else media_id,
        "resume_dlna": [speaker["entity_id"]],
    }
    if cue_selection == "missing":
        path.unlink()
    monkeypatch.setattr("custom_components.homecall.views.dlna_candidates", lambda _: [speaker])
    monkeypatch.setattr("custom_components.homecall.views.local_url", lambda *_: "http://ha:8123")
    monkeypatch.setattr(SpeakerTestView, "context", lambda *_: None)
    manager = hass.data[DOMAIN]["resume_manager"] = Mock()

    response = await SpeakerTestView(hass).post(
        http_request({"action": "test", "entity_id": speaker["entity_id"]})
    )

    assert response.status == 200
    result = json.loads(response.body)
    cue, cue_duration = None, 0
    if expected_cue == "custom":
        cue, cue_duration = await async_custom_chime(hass, media_id)
    elif expected_cue == "built-in":
        cue_duration = chime_duration()
    expected_duration = TEST_TONE_DURATION + cue_duration
    clip = hass.data[DOMAIN]["clips"][result["receipt"]][1]
    assert clip == encode_test_audio(expected_cue is not None, cue)
    assert result["diagnostics"]["duration_seconds"] == round(expected_duration, 3)
    hass.services.async_call.assert_awaited_once()
    if transport == "dlna":
        assert result["requires_confirmation"] is True
        assert manager.prepare.call_args.args[2] == expected_duration
    if transport == "music_assistant":
        assert hass.services.async_call.call_args.args[2]["use_pre_announce"] is False


async def test_chime_requires_configured_source_and_local_path(hass, tmp_path, monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    resolve = AsyncMock(return_value=SimpleNamespace(path=None))
    monkeypatch.setattr("custom_components.homecall.audio.async_resolve_media", resolve)
    media_id = "media-source://media_source/local/door.mp3"
    hass.config.media_dirs = {}
    assert await async_custom_chime(hass, media_id) is None
    resolve.assert_not_awaited()
    hass.config.media_dirs["local"] = str(tmp_path)
    assert await async_custom_chime(hass, media_id) is None
    resolve.assert_awaited_once_with(hass, media_id, target_media_player=None)


async def test_reloaded_entry_during_chime_validation_cannot_be_overwritten(
    hass, http_request, monkeypatch
):
    async def reload_entry(hass, media_id):
        hass.data[DOMAIN]["entry"] = Mock()
        return b"decoded", 1

    monkeypatch.setattr("custom_components.homecall.views.async_custom_chime", reload_entry)
    request = http_request(
        {
            "page": "announcements",
            "announcement_chime": True,
            "skip_cast_chime": False,
            "custom_chime": "media-source://media_source/local/door.mp3",
        }
    )
    with pytest.raises(web.HTTPServiceUnavailable):
        await SettingsView(hass).post(request)
    hass.config_entries.async_update_entry.assert_not_called()
