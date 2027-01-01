import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

async function createCard(style = {}) {
  const script = await readFile(
    "../custom_components/homecall/frontend/homecall-card.js",
    "utf8",
  );
  const elements = new Map();
  vm.runInNewContext(script, {
    HTMLElement: class {
      attachShadow() {}
    },
    customElements: {
      get: (name) => elements.get(name),
      define: (name, value) => elements.set(name, value),
    },
    window: { customCards: [] },
    getComputedStyle: () => style,
  });
  const Card = elements.get("homecall-card");
  return new Card();
}

test("typing a name updates the existing label and preserves live controls and session", async () => {
  const card = await createCard();
  const name = { textContent: "", title: "", hidden: true };
  const button = {};
  const view = {
    dataset: { named: "false" },
    querySelector(selector) {
      if (selector === ".card-name") return name;
      if (selector === ".main") return button;
      throw new Error("Unexpected selector " + selector);
    },
  };
  const config = {
    type: "custom:homecall-card",
    default_targets: ["media_player.test"],
    grid_options: { columns: 12, rows: 2 },
  };
  const session = {};
  const selected = ["media_player.test"];
  card.config = config;
  card._view = view;
  card.dataset = { named: "false" };
  card._phase = "recording";
  card._session = session;
  card._selection = selected;
  const observed = [];
  const unobserved = [];
  card._layoutObserver = {
    observe: (element) => observed.push(element),
    unobserve: (element) => unobserved.push(element),
  };
  let layouts = 0;
  card._applyLayout = () => {
    layouts++;
    view.dataset.layoutReady = "true";
  };
  card._close = () => assert.fail("Name typing must not reset the card");
  card._render = () => assert.fail("Name typing must not recreate the card");

  for (const value of [
    "O",
    "Ou",
    "Out",
    "Outside",
    "Outside ",
    "Outside 🍃",
    "<b>Outside</b>",
  ]) {
    card.setConfig({ ...config, name: value });
    assert.equal(card._view, view);
    assert.equal(card._view.querySelector(".main"), button);
    assert.equal(name.textContent, value.trim());
    assert.equal(name.title, value.trim());
    assert.equal(name.hidden, false);
    assert.equal(card.dataset.named, "true");
    assert.equal(card._phase, "recording");
    assert.equal(card._session, session);
    assert.equal(card._selection, selected);
    assert.equal(
      layouts,
      1,
      "Only the transition to a named card changes layout",
    );
  }
  assert.deepEqual(observed, [name, view]);

  card.setConfig({ ...card.config, grid_options: { columns: 6, rows: 4 } });
  assert.equal(card._view, view);
  assert.equal(card.config.grid_options.rows, 4);
  assert.equal(
    layouts,
    1,
    "HA grid resizing is observed after actual size changes",
  );

  card.setConfig({ ...card.config, name: "   " });
  assert.equal(name.hidden, true);
  assert.equal(name.textContent, "");
  assert.equal(card.dataset.named, "false");
  assert.equal(card.getCardSize(), 1);
  assert.deepEqual(unobserved, [name, view]);
  assert.equal(layouts, 2);
  assert.equal(card._session, session);
  card.setConfig({ ...card.config, name: "Again" });
  assert.equal(name.textContent, "Again");
  assert.equal(layouts, 3);
  assert.equal(card.getCardSize(), 2);
});

test("speaker, diagnostic or unknown configuration changes retain the original full reset", async () => {
  for (const delta of [
    { show_speaker_selection: false },
    { show_diagnostics: true },
    { default_targets: ["media_player.other"] },
    { some_future_option: true },
  ]) {
    const card = await createCard();
    const previous = { type: "custom:homecall-card", name: "Outside" };
    card.config = previous;
    card._view = {};
    let closed = 0;
    let rendered = 0;
    card._close = () => {
      closed++;
    };
    card._render = () => {
      rendered++;
    };
    card._updateName = () =>
      assert.fail("Non-presentation config cannot use the shortcut");
    card.setConfig({ ...previous, ...delta, name: "Inside" });
    assert.equal(closed, 1);
    assert.equal(rendered, 1);
    assert.equal(card.config.name, "Inside");
  }
});

test("identical configs remain no-ops; disconnected cards still initialize normally", async () => {
  const card = await createCard();
  const config = { type: "custom:homecall-card", name: "Outside" };
  card.config = config;
  card._view = null;
  let closed = 0;
  let rendered = 0;
  card._close = () => closed++;
  card._render = () => rendered++;
  card.setConfig({ ...config });
  assert.equal(closed, 0);
  assert.equal(rendered, 0);
  card.setConfig({ ...config, name: "Inside" });
  assert.equal(closed, 1);
  assert.equal(rendered, 1);
});

test("during a transient zero-width or pre-minimum-height preview, never apply a layout", async () => {
  const card = await createCard({ minHeight: "120px" });
  const name = { hidden: false };
  const view = {
    dataset: { named: "true", layoutReady: "true" },
    offsetHeight: 120,
    querySelector(selector) {
      assert.equal(selector, ".card-name");
      return name;
    },
  };
  card.config = { name: "Outside" };
  card._view = view;
  card._layout = { button: 45 };
  for (const [width, height] of [
    [0, 120],
    [231, 0],
    [231, 56],
    [231, 118],
  ]) {
    card.clientWidth = width;
    view.offsetHeight = height;
    view.dataset.layoutReady = "true";
    card._applyLayout();
    assert.equal(view.dataset.layoutReady, "false");
    assert.equal(
      card._layout.button,
      45,
      "Existing valid geometry must not be overwritten",
    );
  }
});

test("a named layout with no positive finite button size is never painted", async () => {
  const card = await createCard({
    minHeight: "120px",
    fontFamily: "Arial",
    marginInlineEnd: "0px",
    borderLeftWidth: "1px",
    borderRightWidth: "1px",
    borderBottomWidth: "1px",
  });
  const name = { hidden: false };
  const canvas = {
    getContext: () => ({ measureText: () => ({ width: 35 }) }),
  };
  const summary = { getBoundingClientRect: () => ({ width: 32 }) };
  const view = {
    offsetHeight: 120,
    dataset: { named: "true" },
    querySelector: (selector) =>
      ({ ".card-name": name, canvas, summary })[selector],
    style: {
      setProperty: () => assert.fail("Invalid geometry must not be written"),
    },
  };
  card.config = { name: "Outside" };
  card.clientWidth = 231;
  card._view = view;
  const last = { button: 45 };
  card._layout = last;
  for (const button of [0, -1, NaN, Infinity]) {
    view.dataset.layoutReady = "true";
    card._measureNamedLayout = () => ({ button });
    card._applyLayout();
    assert.equal(view.dataset.layoutReady, "false");
    assert.equal(card._layout, last);
  }
});
