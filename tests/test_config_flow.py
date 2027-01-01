"""Exercise the real HA flow classes at input and result boundaries."""

from unittest.mock import AsyncMock, Mock

import pytest

from custom_components.homecall.config_flow import HomeCallConfigFlow


@pytest.fixture
def flow(hass, monkeypatch):
    flow = HomeCallConfigFlow()
    flow.hass = hass
    flow._values = {
        "public_url": "https://ha.example.com",
        "use_system_url": False,
        "use_all": True,
        "default_targets": [],
    }
    monkeypatch.setattr(flow, "async_show_form", Mock(side_effect=lambda **x: x))
    monkeypatch.setattr(flow, "async_show_menu", Mock(side_effect=lambda **x: x))
    monkeypatch.setattr(flow, "_create", AsyncMock(return_value={"type": "create_entry"}))
    return flow


async def test_connection_menu(flow):
    result = await flow.async_step_user()
    assert result["menu_options"] == [
        "alexa_setup",
        "dlna_setup",
        "music_assistant_setup",
        "cast_setup",
        "echomuse_setup",
        "voice_satellite_setup",
    ]
    assert (await flow.async_step_alexa_setup())["menu_options"] == [
        "system_address",
        "custom_address",
    ]


async def test_invalid_custom_address_stays_in_form(flow):
    result = await flow.async_step_custom_address({"public_url": "http://ha.example.com"})
    assert result["errors"] == {"base": "invalid_url"}
    flow._create.assert_not_awaited()


async def test_valid_custom_address_continues_to_devices(flow):
    result = await flow.async_step_custom_address({"public_url": " https://other.example.com/ "})
    assert flow._values["public_url"] == "https://other.example.com"
    assert not flow._values["use_system_url"]
    assert result["step_id"] == "devices"


async def test_system_address_requires_available_https(flow, monkeypatch):
    monkeypatch.setattr("custom_components.homecall.config_flow.system_url", lambda h: "")
    result = await flow.async_step_system_address({})
    assert result["errors"]["base"] == "no_system_url"


async def test_all_devices_creates_entry(flow):
    await flow.async_step_all_devices()
    assert flow._values["use_all"]
    flow._create.assert_awaited_once()


async def test_custom_devices_reject_unknown(flow, monkeypatch):
    monkeypatch.setattr(
        "custom_components.homecall.config_flow.targets",
        lambda h: [{"entity_id": "notify.kitchen_speak", "name": "Kitchen"}],
    )
    result = await flow.async_step_custom_devices({"default_targets": ["notify.unknown_speak"]})
    assert result["errors"]["base"] == "select_echo"
    flow._create.assert_not_awaited()


async def test_custom_devices_updates_scope(flow, monkeypatch):
    monkeypatch.setattr(
        "custom_components.homecall.config_flow.targets",
        lambda h: [{"entity_id": "notify.kitchen_speak", "name": "Kitchen"}],
    )
    await flow.async_step_custom_devices({"default_targets": ["notify.kitchen_speak"]})
    assert not flow._values["use_all"]
    assert flow._values["default_targets"] == ["notify.kitchen_speak"]
    flow._create.assert_awaited_once()


@pytest.fixture
def options(hass, entry, monkeypatch):
    from custom_components.homecall.config_flow import HomeCallOptionsFlow

    options = HomeCallConfigFlow.async_get_options_flow(entry)
    assert isinstance(options, HomeCallOptionsFlow)
    options.hass = hass
    options.handler = "entry-id"
    hass.config_entries.async_get_known_entry = Mock(return_value=entry)
    for name in ("async_show_form", "async_show_menu", "async_create_entry"):
        monkeypatch.setattr(options, name, Mock(side_effect=lambda **values: values))
    return options


async def test_options_save_connection_without_losing_device_scope(options, entry):
    entry.options = {"use_all": False, "default_targets": ["notify.kitchen_speak"]}
    assert (await options.async_step_init())["menu_options"] == ["connection", "devices"]
    assert (await options.async_step_connection())["step_id"] == "connection"
    assert (await options.async_step_devices())["step_id"] == "devices"
    result = await options.async_step_custom_address({"public_url": "https://other.example.com/"})
    assert result["data"] == {
        **entry.options,
        "public_url": "https://other.example.com",
        "use_system_url": False,
    }
    assert (await options.async_step_custom_address({"public_url": "http://invalid"}))[
        "errors"
    ] == {"base": "invalid_url"}


async def test_options_system_address(options, monkeypatch):
    await options.async_step_init()
    assert (await options.async_step_system_address())["description_placeholders"][
        "address"
    ] == "https://ha.example.com"
    assert (await options.async_step_system_address({}))["data"]["use_system_url"] is True
    monkeypatch.setattr("custom_components.homecall.config_flow.system_url", lambda h: "")
    assert (await options.async_step_system_address({}))["errors"] == {"base": "no_system_url"}


async def test_options_device_selection(options, monkeypatch, entry):
    monkeypatch.setattr(
        "custom_components.homecall.config_flow.targets",
        lambda h: [{"entity_id": "notify.kitchen_speak", "name": "Kitchen"}],
    )
    await options.async_step_init()
    assert (await options.async_step_custom_devices({"default_targets": []}))["errors"] == {
        "base": "select_echo"
    }
    result = await options.async_step_custom_devices({"default_targets": ["notify.kitchen_speak"]})
    assert result["data"]["use_all"] is False
    assert result["data"]["default_targets"] == ["notify.kitchen_speak"]
    entry.options = result["data"]
    result = await options.async_step_all_devices()
    assert result["data"]["use_all"] is True
    assert result["data"]["default_targets"] == ["notify.kitchen_speak"]


async def test_dlna_only_setup_does_not_require_public_url(flow):
    result = await flow.async_step_dlna_setup()
    assert result["step_id"] == "dlna_setup"
    await flow.async_step_dlna_setup({})
    assert flow._values["public_url"] == ""
    flow._create.assert_awaited_once()


async def test_music_assistant_setup_without_public_address(hass, monkeypatch):
    flow = HomeCallConfigFlow()
    flow.hass = hass
    await flow.async_step_user()
    result = await flow.async_step_music_assistant_setup()
    assert result["step_id"] == "music_assistant_setup"
    assert flow._values["public_url"] == ""
    assert flow._values["use_all"] is False
    unique_id = AsyncMock()
    check_duplicate = Mock()
    monkeypatch.setattr(flow, "async_set_unique_id", unique_id)
    monkeypatch.setattr(flow, "_abort_if_unique_id_configured", check_duplicate)
    created = await flow.async_step_music_assistant_setup({})
    unique_id.assert_awaited_once_with("homecall")
    check_duplicate.assert_called_once_with()
    assert created["type"] == "create_entry"
    assert created["title"] == "HomeCall"
    assert created["data"] == {
        "use_all": False,
        "use_system_url": False,
        "public_url": "",
        "default_targets": [],
    }


async def test_cast_setup_without_public_address(flow):
    result = await flow.async_step_cast_setup()
    assert result["step_id"] == "cast_setup"
    assert not flow._values["use_all"]
    assert flow._values["public_url"] == ""
    await flow.async_step_cast_setup({})
    flow._create.assert_awaited_once()


async def test_echomuse_setup_without_public_address(flow):
    result = await flow.async_step_echomuse_setup()
    assert result["step_id"] == "echomuse_setup"
    assert flow._values["public_url"] == ""
    assert flow._values["use_all"] is False
    result = await flow.async_step_echomuse_setup({})
    assert result["type"] == "create_entry"


async def test_voice_satellite_setup_without_public_address(flow):
    result = await flow.async_step_voice_satellite_setup()
    assert result["step_id"] == "voice_satellite_setup"
    assert flow._values["public_url"] == ""
    assert flow._values["use_all"] is False
    result = await flow.async_step_voice_satellite_setup({})
    assert result["type"] == "create_entry"


async def test_system_address_preview_and_confirmation(flow):
    preview = await flow.async_step_system_address()
    assert preview["description_placeholders"] == {"address": "https://ha.example.com"}
    assert (await flow.async_step_system_address({}))["step_id"] == "devices"
    assert flow._values["use_system_url"] is True
    assert flow._values["public_url"] == "https://ha.example.com"


async def test_custom_forms_are_prefilled(flow, options, monkeypatch):
    monkeypatch.setattr(
        "custom_components.homecall.config_flow.targets",
        lambda _: [{"entity_id": "notify.kitchen_speak", "name": "Kitchen"}],
    )
    await options.async_step_init()
    for handler in (flow, options):
        address = await handler.async_step_custom_address()
        assert address["data_schema"]({}) == {"public_url": "https://ha.example.com"}
        devices = await handler.async_step_custom_devices()
        assert devices["data_schema"]({}) == {"default_targets": []}
