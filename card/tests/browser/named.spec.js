import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { registerHomeAssistantFixtures } from "./ha-fixture.js";

const script = await readFile(
  new URL(
    "../../../custom_components/homecall/frontend/homecall-card.js",
    import.meta.url,
  ),
  "utf8",
);

async function fixture(page, width, height, config, direction = "ltr") {
  await page.setContent(
    `<!doctype html><style>body{--primary-color:#009ac0;--error-color:#db4437;--primary-text-color:#222;--secondary-text-color:#666;--ha-font-size-s:12px;--ha-font-size-m:14px;--ha-font-size-l:16px;--ha-line-height-normal:1.5;--ha-line-height-condensed:1.2;--ha-border-radius-md:8px;--ha-border-radius-lg:12px;--ha-space-2:8px;--primary-font-family:Arial,sans-serif;font:14px Arial}homecall-card{display:block;width:${width}px;${height === "auto" ? "" : `height:${height}px`}}</style><main dir="${direction}"></main>`,
  );
  await page.evaluate(registerHomeAssistantFixtures);
  await page.addScriptTag({ content: script });
  await page.evaluate((config) => {
    const card = document.createElement("homecall-card");
    card._load = function () {
      this._phase = "ready";
      this._selection = ["media_player.test"];
      this._view.querySelector("summary span").textContent = "1 speaker";
      this._button("Mikrofon starten");
    };
    card.config = config;
    card._hass = { locale: { language: "en" } };
    card._lang = "en";
    document.querySelector("main").append(card);
  }, config);
  await expect(page.locator("homecall-card .main")).toBeVisible();
}

async function geometry(page) {
  return page.locator("homecall-card").evaluate((card) => {
    const get = (s) => card.shadowRoot.querySelector(s);
    const rect = (s) => {
      const r = get(s).getBoundingClientRect();
      return {
        x: r.x,
        y: r.y,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
        cx: r.x + r.width / 2,
        cy: r.y + r.height / 2,
      };
    };
    return {
      card: rect("ha-card"),
      halo: rect(".halo"),
      main: rect(".main"),
      name: rect(".card-name"),
      timer: rect(".time"),
      selector: rect("summary"),
      discard: rect(".discard"),
      font: getComputedStyle(get(".card-name")).fontSize,
      text: get(".card-name").textContent,
      title: get(".card-name").title,
      captionHidden: get(".action-label").hidden,
      overflow: get(".card-name").scrollWidth > get(".card-name").clientWidth,
    };
  });
}
function clearance(circle, rect) {
  return (
    Math.hypot(
      Math.max(rect.x - circle.cx, 0, circle.cx - rect.right),
      Math.max(rect.y - circle.cy, 0, circle.cy - rect.bottom),
    ) -
    circle.width / 2
  );
}

for (const width of [150, 184, 215, 372, 500])
  for (const height of [120, 184, 248])
    for (const selector of [true, false]) {
      test(`named ${width}×${height}, selector ${selector}, stable control rail`, async ({
        page,
      }) => {
        await fixture(page, width, height, {
          name: "Outside",
          show_speaker_selection: selector,
        });
        await expect(page.locator("homecall-card .card-name")).toHaveText(
          "Outside",
        );
        const ready = await geometry(page);
        expect(ready.font).toBe("16px");
        expect(ready.name.y - ready.halo.bottom).toBeGreaterThanOrEqual(7.5);
        expect(ready.name.bottom).toBeLessThanOrEqual(ready.card.bottom - 7);
        expect(ready.captionHidden).toBe(true);
        for (const phase of [
          "starting",
          "recording",
          "recorded",
          "sending",
          "sent",
          "error",
          "ready",
        ]) {
          await page.locator("homecall-card").evaluate((card, phase) => {
            card._phase = phase;
            card._syncPhase();
          }, phase);
          const current = await geometry(page);
          expect(current.main).toEqual(ready.main);
          expect(current.name).toEqual(ready.name);
          expect(current.font).toEqual(ready.font);
          if (phase === "recording") {
            expect(
              Math.abs(current.timer.cy - current.halo.cy),
            ).toBeLessThanOrEqual(1);
            expect(
              Math.abs(current.discard.cy - current.halo.cy),
            ).toBeLessThanOrEqual(1);
            expect(
              clearance(current.halo, current.timer),
            ).toBeGreaterThanOrEqual(3);
            expect(
              clearance(current.halo, current.discard),
            ).toBeGreaterThanOrEqual(3);
            if (selector)
              expect(
                current.timer.y - current.selector.bottom,
              ).toBeGreaterThanOrEqual(3);
          }
        }
      });
    }

test("long RTL name is safe text and ellipsizes without changing native typography", async ({
  page,
}) => {
  const name =
    "خارج المنزل · <img src=x onerror=alert(1)> · " +
    "Fijne buitenruimte ".repeat(20);
  await fixture(page, 184, 184, { name }, "rtl");
  await expect(page.locator("homecall-card .card-name")).toHaveText(
    name.trim(),
  );
  const g = await geometry(page);
  expect(g.overflow).toBe(true);
  expect(g.title).toBe(name.trim());
  expect(g.font).toBe("16px");
  await expect(page.locator("homecall-card .card-name img")).toHaveCount(0);
  await page.locator("homecall-card").evaluate((card) => {
    card._phase = "recording";
    card._syncPhase();
  });
  const recording = await geometry(page);
  expect(clearance(recording.halo, recording.timer)).toBeGreaterThanOrEqual(3);
  expect(recording.timer.y - recording.selector.bottom).toBeGreaterThanOrEqual(
    3,
  );
});

test("theme font changes and live resizes are reflected without shrinking", async ({
  page,
}) => {
  await fixture(page, 372, 120, { name: "Outside" });
  const two = await geometry(page);
  await page.locator("homecall-card").evaluate((card) => {
    card.style.height = "248px";
    card.style.setProperty("--ha-font-size-l", "20px");
    card.style.setProperty("--ha-card-background", "#181818");
    card.style.setProperty("--primary-text-color", "#eee");
  });
  await expect.poll(async () => (await geometry(page)).font).toBe("20px");
  await expect
    .poll(async () => (await geometry(page)).main.width)
    .toBeGreaterThan(two.main.width);
  const larger = await geometry(page);
  expect(larger.name.y - larger.halo.bottom).toBeGreaterThanOrEqual(7.5);
  expect(larger.name.bottom).toBeLessThan(larger.card.bottom);
});

test("auto height expands for the name and removed name restores the original size", async ({
  page,
}) => {
  await fixture(page, 372, "auto", {});
  // Match Home Assistant's standards-mode Sections wrapper, whose parent
  // has an intrinsic (auto) height. Quirks-mode percentage heights resolve
  // against the viewport instead and do not represent this layout.
  expect(await page.evaluate(() => document.compatMode)).toBe("CSS1Compat");
  await expect.poll(async () => (await geometry(page)).card.height).toBe(56);
  await page
    .locator("homecall-card")
    .evaluate((card) => card.setConfig({ name: "Outside" }));
  await expect.poll(async () => (await geometry(page)).card.height).toBe(120);
  await page
    .locator("homecall-card")
    .evaluate((card) => card.setConfig({ name: " " }));
  await expect(page.locator("homecall-card .card-name")).toBeHidden();
  await expect.poll(async () => (await geometry(page)).card.height).toBe(56);
  await page
    .locator("homecall-card")
    .evaluate((card) => card.setConfig({ name: "Outside again" }));
  await expect.poll(async () => (await geometry(page)).card.height).toBe(120);
});

for (const [width, height] of [
  [150, 120],
  [231, 120],
  [231, 184],
  [470, 248],
]) {
  test(`typing and erasing a name keeps the same mounted microphone at ${width}×${height}`, async ({
    page,
  }) => {
    await fixture(page, width, height, {});
    const result = await page
      .locator("homecall-card")
      .evaluate(async (card) => {
        const initialView = card.shadowRoot.querySelector("ha-card");
        const button = card.shadowRoot.querySelector(".main");
        const phase = card._phase;
        const samples = [];
        const nextFrame = () => new Promise(requestAnimationFrame);
        const read = () => {
          const view = card.shadowRoot.querySelector("ha-card");
          const current = card.shadowRoot.querySelector(".main");
          const rect = current.getBoundingClientRect();
          const base = current.shadowRoot
            .querySelector("[part=base]")
            .getBoundingClientRect();
          return {
            sameView: view === initialView,
            sameButton: current === button,
            samePhase: phase === card._phase,
            name: card.shadowRoot.querySelector(".card-name").textContent,
            named: view.dataset.named === "true",
            ready: view.dataset.layoutReady === "true",
            buttonWidth: rect.width,
            buttonHeight: rect.height,
            baseWidth: base.width,
            baseHeight: base.height,
            cardWidth: view.offsetWidth,
            cardHeight: view.offsetHeight,
            size: parseFloat(
              getComputedStyle(view).getPropertyValue("--homecall-button-size"),
            ),
          };
        };
        for (const name of [
          "O",
          "Ou",
          "Out",
          "Outs",
          "Outside",
          "Outside terrace",
          "Outside terrace 🍃",
          "Outside",
          "O",
          "",
          "Again",
          "Again!",
          " ",
        ]) {
          card.setConfig({ ...card.config, name });
          samples.push(read());
          await nextFrame();
          samples.push(read());
          await nextFrame();
          samples.push(read());
        }
        return samples;
      });
    let stableSize;
    for (const sample of result) {
      expect(sample.sameButton).toBe(true);
      expect(sample.sameView).toBe(true);
      expect(sample.samePhase).toBe(true);
      if (!sample.named) {
        stableSize = undefined;
        continue;
      }
      if (!sample.ready) continue;
      expect(sample.size).toBeGreaterThan(0);
      expect(sample.buttonWidth).toBeLessThanOrEqual(sample.size + 1);
      expect(sample.buttonHeight).toBeLessThanOrEqual(sample.size + 1);
      expect(sample.baseWidth).toBeLessThanOrEqual(sample.size + 1);
      expect(sample.baseHeight).toBeLessThanOrEqual(sample.size + 1);
      expect(sample.size).toBeLessThanOrEqual(
        Math.min(sample.cardWidth, sample.cardHeight),
      );
      stableSize ??= sample.size;
      expect(sample.size).toEqual(stableSize);
    }
    await expect(page.locator("homecall-card .card-name")).toBeHidden();
  });
}

test("named preview suppresses transient invalid geometry during a native resize", async ({
  page,
}) => {
  await fixture(page, 231, 120, { name: "Outside" });
  const samples = await page.locator("homecall-card").evaluate(async (card) => {
    const button = card.shadowRoot.querySelector(".main");
    const view = card.shadowRoot.querySelector("ha-card");
    const samples = [];
    for (const width of [0, 20, 231, 470, 231]) {
      card.style.width = width + "px";
      card._applyLayout();
      const bounds = button.getBoundingClientRect();
      samples.push({
        ready: view.dataset.layoutReady === "true",
        visible: getComputedStyle(button).visibility === "visible",
        width: bounds.width,
        height: bounds.height,
        cardWidth: view.offsetWidth,
      });
    }
    return samples;
  });
  expect(samples[0].visible).toBe(false);
  expect(samples[1].visible).toBe(false);
  for (const sample of samples.slice(2)) {
    expect(sample.ready).toBe(true);
    expect(sample.visible).toBe(true);
    expect(sample.width).toBeLessThanOrEqual(sample.cardWidth);
    expect(sample.height).toBeLessThanOrEqual(120);
  }
});
