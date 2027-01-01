import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { homeCallNamedLayout, homeCallName } from "../src/layout.js";

const normal = { nameHeight: 20, timeWidth: 46, timeHeight: 21 };

test("optional name is plain text, whitespace-normalized, and never coerced", () => {
  for (const empty of [null, undefined, "", "   ", "\t\n", 42, true, {}, []])
    assert.equal(homeCallName(empty), "");
  assert.equal(homeCallName("  Outside  terrace \n "), "Outside terrace");
  assert.equal(
    homeCallName("<img src=x onerror=alert(1)>"),
    "<img src=x onerror=alert(1)>",
  );
  assert.equal(homeCallName("Überall · 🏠 الخارج"), "Überall · 🏠 الخارج");
});

test("named grid uses HA's two-row minimum without changing existing card sizes", async () => {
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
  });
  const Card = elements.get("homecall-card");
  const card = new Card();
  for (const config of [
    undefined,
    {},
    { name: "" },
    { name: " " },
    { title: "Old beta" },
    { name: false },
  ]) {
    card.config = config;
    assert.equal(card.getCardSize(), 1);
    assert.deepEqual(JSON.parse(JSON.stringify(card.getGridOptions())), {
      columns: 6,
      rows: 1,
      min_columns: 6,
      min_rows: 1,
    });
  }
  card.config = { name: "Outside", grid_options: { columns: 12, rows: 4 } };
  assert.equal(card.getCardSize(), 2);
  assert.deepEqual(JSON.parse(JSON.stringify(card.getGridOptions())), {
    columns: 6,
    rows: 2,
    min_columns: 6,
    min_rows: 2,
  });
  assert.equal(
    card.config.grid_options.rows,
    4,
    "manual grid options never mutated",
  );
});

test("name, halo, selector and timer clear each other across realistic Sections dimensions", () => {
  let cases = 0;
  for (const width of [
    150, 160, 180, 184, 199, 200, 215, 246, 280, 320, 372, 390, 480, 720, 1200,
  ]) {
    for (const height of [
      120, 128, 160, 184, 200, 220, 248, 312, 376, 600, 900,
    ]) {
      for (const selector of [true, false]) {
        const metrics = normal;
        const x = homeCallNamedLayout(width, height, selector, metrics);
        const radius = x.button * 0.59;
        assert.ok(
          x.button >= 24 && x.button <= 240,
          `${width}x${height}: usable microphone ${x.button}`,
        );
        assert.ok(x.centerY - radius >= x.padding + 1 - 0.01, "top clearance");
        assert.ok(
          x.nameTop - x.centerY - radius >= 8 - 0.01,
          "native title gap",
        );
        assert.ok(
          x.nameTop + metrics.nameHeight <= height - x.padding - 1 + 0.01,
          "title bottom clearance",
        );
        assert.ok(width / 2 - radius >= x.railInset - 0.01, "rail clearance");
        if (selector)
          assert.ok(
            x.centerY - metrics.timeHeight / 2 >=
              x.selectorTop + 1 + 32 + 4 - 0.01,
            "selector/timer clearance",
          );
        assert.ok(x.visualHeight >= 0);
        cases++;
      }
    }
  }
  console.log(`Checked ${cases} named size/selector combinations.`);
});

test("microphone grows with available height; name size remains fixed", () => {
  for (const selector of [false, true]) {
    const layouts = [120, 184, 248, 312, 376].map((h) =>
      homeCallNamedLayout(372, h, selector, normal),
    );
    assert.ok(layouts[0].button < layouts[1].button);
    assert.ok(layouts[1].button < layouts[2].button);
    for (let i = 1; i < layouts.length; i++)
      assert.ok(layouts[i].button >= layouts[i - 1].button);
    assert.ok(
      layouts.every((x) => x.nameHeight === 20 && x.named && !x.showLabel),
    );
  }
});

test("widening through the compact-control breakpoint never shrinks the named microphone", () => {
  for (const height of [120, 184, 248]) {
    let previous = 0;
    for (let width = 150; width <= 390; width += 1) {
      const current = homeCallNamedLayout(width, height, true, normal).button;
      assert.ok(
        current >= previous,
        `${width} × ${height} shrank ${previous} → ${current}`,
      );
      previous = current;
    }
  }
});

test("custom theme metrics are reserved, rather than reducing typography", () => {
  for (const nameHeight of [16, 20, 24, 28, 32]) {
    for (const timeWidth of [32, 45, 50, 60]) {
      for (const timeHeight of [18, 21, 24, 28]) {
        for (const height of [120, 184, 248, 312]) {
          const x = homeCallNamedLayout(320, height, true, {
            nameHeight,
            timeWidth,
            timeHeight,
          });
          assert.equal(x.nameHeight, nameHeight);
          assert.ok(x.nameTop + nameHeight <= height - 8 - 1 + 0.01);
          assert.ok(x.centerY - Math.max(timeHeight / 2, 0) >= 45 - 0.01);
        }
      }
    }
  }
});

test("legacy one-row override or unusual dimensions return finite, nonnegative geometry", () => {
  for (const w of [100, 150, 200])
    for (const h of [56, 64, 80, 100]) {
      const x = homeCallNamedLayout(w, h, true, normal);
      for (const field of [
        "button",
        "centerY",
        "visualHeight",
        "icon",
        "nameTop",
      ]) {
        assert.ok(Number.isFinite(x[field]) && x[field] >= 0, field);
      }
    }
});

test("editor preserves unrelated YAML and manually selected grid rows while adding/removing name", async () => {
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
  });
  const Editor = elements.get("homecall-card-editor");
  const editor = new Editor();
  editor._render = () => {};
  editor._emit = (config) => {
    editor._config = config;
  };
  editor._config = {
    type: "custom:homecall-card",
    grid_options: { rows: 4, columns: 6 },
    default_targets: ["media_player.test"],
    unrelated: true,
  };
  editor._change({ name: "Outside", show_speaker_selection: false });
  assert.equal(editor._config.name, "Outside");
  assert.equal(editor._config.show_speaker_selection, false);
  editor._change({ show_diagnostics: true });
  assert.equal(editor._config.name, "Outside");
  editor._change({ name: "   " });
  assert.ok(!("name" in editor._config));
  assert.equal(editor._config.grid_options.rows, 4);
  assert.equal(editor._config.default_targets[0], "media_player.test");
  assert.equal(editor._config.unrelated, true);
});
