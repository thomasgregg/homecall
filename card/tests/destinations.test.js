import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { homeCallLayout } from "../src/layout.js";

const classes = new Map(
  [
    "ha-form",
    "ha-checkbox",
    "ha-expansion-panel",
    "ha-list-selectable",
    "ha-list-item-option",
  ].map((tag) => [tag, class {}]),
);
const bundle = await readFile(
  new URL(
    "../../custom_components/homecall/frontend/homecall-card.js",
    import.meta.url,
  ),
  "utf8",
);
vm.runInNewContext(bundle, {
  HTMLElement: class {
    attachShadow() {}
    dispatchEvent(event) {
      this.lastConfig = event.detail.config;
    }
  },
  CustomEvent: class {
    constructor(type, options) {
      this.detail = options.detail;
    }
  },
  customElements: {
    get: (name) => classes.get(name),
    define: (name, value) => classes.set(name, value),
  },
  window: { customCards: [], removeEventListener() {} },
  document: {
    removeEventListener() {},
    createElement() {
      return {
        children: [],
        setAttribute() {},
        addEventListener() {},
        append() {},
        toggleAttribute() {},
      };
    },
  },
  setTimeout,
  clearTimeout,
  cancelAnimationFrame() {},
});
const Outside = "media_player.outside",
  Kitchen = "media_player.kitchen";
const rooms = [Outside, Kitchen];
const targets = rooms.map((entity_id) => ({
  entity_id,
  name: entity_id,
  available: true,
}));
const Card = classes.get("homecall-card"),
  Editor = classes.get("homecall-card-editor");
function fixture() {
  const card = new Card();
  const node = {
    matches: () => false,
    remove() {},
    querySelector() {
      return node;
    },
    setAttribute() {},
    replaceChildren() {},
    append() {},
  };
  card._hass = {
    fetchWithAuth: async () => ({
      ok: true,
      json: async () => ({ targets, default_targets: [] }),
    }),
  };
  card._render = () => {
    card._view = node;
    card.pending = card._load();
  };
  card._updateSelection = () => {};
  card._warmRecorder =
    card._button =
    card._setStatus =
    card._setPickerLabel =
      () => {};
  return card;
}
for (const [description, config, expected] of [
  ["omitted targets preserve the usual defaults", {}, rooms],
  ["scalar is one destination", { default_targets: Outside }, [Outside]],
  [
    "trim whitespace and remove duplicates",
    { default_targets: [Outside, " " + Outside] },
    [Outside],
  ],
  [
    "unknown entities never broaden delivery",
    { default_targets: "media_player.missing" },
    [],
  ],
  ["null cannot mean all", { default_targets: null }, []],
  ["invalid object cannot mean all", { default_targets: {} }, []],
  ["explicit empty means none", { default_targets: [] }, []],
  [
    "display names have no routing authority",
    { name: "Kitchen", default_targets: [Outside] },
    [Outside],
  ],
]) {
  test(description, async () => {
    const card = fixture();
    card.setConfig(config);
    await card.pending;
    assert.equal(card._phase, "ready");
    assert.deepEqual([...card._selection], expected);
  });
}
for (const next of [[Kitchen], []]) {
  test(
    "retry after failed configuration change respects " + JSON.stringify(next),
    async () => {
      const card = fixture();
      card.setConfig({ default_targets: [Outside] });
      await card.pending;
      const fetch = card._hass.fetchWithAuth;
      card._hass.fetchWithAuth = async () => {
        throw Error("offline");
      };
      card.setConfig({ default_targets: next });
      await card.pending;
      assert.equal(card._phase, "error");
      card._hass.fetchWithAuth = fetch;
      const load = card._load.bind(card);
      card._load = (selection) => (card.pending = load(selection));
      card._retryAvailability();
      await card.pending;
      assert.equal(card._phase, "ready");
      assert.deepEqual([...card._selection], next);
    },
  );
}
for (const picker of [false, true]) {
  test("recovery respects picker " + picker, async () => {
    const c = fixture();
    c.setConfig({ default_targets: [Outside], show_speaker_selection: picker });
    await c.pending;
    c._hass.states = { [Outside]: { state: "unavailable" } };
    c._syncAvailability();
    assert.deepEqual([...c._selection], []);
    assert.deepEqual([...c._skippedTargets], [Outside]);
    c._hass.states[Outside].state = "idle";
    c._syncAvailability();
    assert.deepEqual([...c._selection], picker ? [] : [Outside]);
    assert.deepEqual([...c._skippedTargets], picker ? [Outside] : []);
  });
}
test("optional name round trip preserves other editor settings", () => {
  const editor = new Editor();
  editor._render = () => {};
  const cfg = {
    type: "custom:homecall-card",
    show_speaker_selection: false,
    default_targets: [Outside],
    grid_options: { columns: 6, rows: 1 },
    show_diagnostics: true,
  };
  editor.setConfig(cfg);
  editor._change({ name: "Living room" });
  assert.equal(editor.lastConfig.name, "Living room");
  editor._change({ name: "  " });
  assert.deepEqual(JSON.parse(JSON.stringify(editor.lastConfig)), cfg);
});
test("unnamed cards keep their layout and tall named cards reserve a label", () => {
  for (const width of [150, 177.5, 184, 199, 200, 246, 280, 376, 500])
    for (const height of [56, 120, 184, 248, 312])
      for (const picker of [false, true]) {
        const old = homeCallLayout(width, height, picker);
        assert.deepEqual(
          homeCallLayout(width, height, picker, 100, null, false),
          old,
        );
        const named = homeCallLayout(width, height, picker, 100, null, true);
        if (height === 56) {
          assert.equal(named.short, true);
          continue;
        }
        assert.equal(named.showLabel, true);
        assert.ok(named.centerY - named.button * 0.59 >= 0);
        const footerY =
          height -
          named.footerBottom -
          1 -
          (width < 200 ? 16 : 22) +
          named.nameOffset;
        assert.ok(
          named.centerY + named.button * 0.59 <= footerY - 11,
          width + " × " + height,
        );
      }
});
for (const allowed of [true, false]) {
  test(
    "a missing fixed speaker returns only if allowed by status: " + allowed,
    async () => {
      const card = fixture();
      let requests = 0;
      card._hass.states = {};
      card._hass.fetchWithAuth = async () => {
        requests++;
        const visible = requests > 1 && allowed ? targets : [targets[1]];
        return {
          ok: true,
          json: async () => ({ targets: visible, default_targets: [] }),
        };
      };
      const load = card._load.bind(card);
      card._load = (selection) => (card.pending = load(selection));
      card.setConfig({
        default_targets: Outside,
        show_speaker_selection: false,
      });
      await card.pending;
      assert.deepEqual([...card._selection], []);
      card._syncAvailability();
      assert.equal(requests, 1);
      card._hass.states[Outside] = { state: "idle" };
      card._syncAvailability();
      await card.pending;
      card._syncAvailability();
      await card.pending;
      assert.equal(requests, 2);
      assert.deepEqual([...card._selection], allowed ? [Outside] : []);
    },
  );
}
test("editing only the label keeps a narrowed selection even if YAML keys move", async () => {
  const card = fixture();
  card.setConfig({
    type: "custom:homecall-card",
    default_targets: rooms,
    show_speaker_selection: true,
  });
  await card.pending;
  const view = card._view;
  card._selection = [Kitchen];
  card._setName = card._labelAction = card._applyLayout = () => {};
  card.setConfig({
    name: "  Kitchen  ",
    default_targets: rooms,
    type: "custom:homecall-card",
  });
  assert.equal(card._view, view);
  assert.equal(card._name, "Kitchen");
  assert.deepEqual([...card._selection], [Kitchen]);
});

test("the microphone ring and name share the available vertical space", () => {
  for (const w of [184, 200, 215, 246, 376]) {
    const narrow = w < 200;
    for (const h of [120, 184, 248, 312]) {
      const compact = w < 280 || h < 240;
      for (const cap of [9, 10, 11]) {
        const layout = homeCallLayout(
          w,
          h,
          false,
          0,
          {
            discard: narrow ? 32 : compact ? 44 : 104,
            time: narrow ? 58 : 65,
            regularTime: 65,
            nameLineHeight: 22,
            nameCap: cap,
          },
          true,
        );
        const top = layout.centerY - layout.button * 0.59;
        const bottom =
          layout.footerBottom +
          1 +
          (narrow ? 16 : 22) -
          layout.nameOffset -
          cap / 2;
        assert.ok(
          Math.abs(top - bottom) < 1,
          JSON.stringify({ w, h, cap, top, bottom }),
        );
        if (h === 120 && w >= 200) assert.equal(layout.button, 47);
      }
    }
  }
});
