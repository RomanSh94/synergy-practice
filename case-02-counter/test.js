"use strict";

// Проверка фактического script.js через имитацию минимального DOM.
// Запуск: node --test test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function setup() {
  const elements = {};
  for (const id of ["result", "minus", "plus", "message"]) {
    const classes = new Set();
    const handlers = {};
    elements[id] = {
      textContent: "",
      disabled: false,
      classList: {
        add: (...items) => items.forEach(item => classes.add(item)),
        remove: (...items) => items.forEach(item => classes.delete(item)),
        contains: item => classes.has(item),
      },
      addEventListener: (type, handler) => { handlers[type] = handler; },
      click() { if (!this.disabled) handlers.click(); },
    };
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "script.js"), "utf8"), {
    document: { getElementById: id => elements[id] },
  });
  return elements;
}

function click(button, times = 1) {
  for (let i = 0; i < times; i++) button.click();
}

test("initial state: 0, red; both enabled; no warning", () => {
  const { result, minus, plus, message } = setup();
  assert.equal(result.textContent, "0");
  assert.ok(result.classList.contains("zero"));
  assert.equal(minus.disabled, false);
  assert.equal(plus.disabled, false);
  assert.equal(message.textContent, "");
});

test("positive, zero and negative states update the class exactly", () => {
  const { result, minus, plus } = setup();
  click(plus);
  assert.equal(result.textContent, "1");
  assert.ok(result.classList.contains("positive"));
  assert.ok(!result.classList.contains("zero"));
  assert.ok(!result.classList.contains("negative"));
  click(minus);
  assert.equal(result.textContent, "0");
  assert.ok(result.classList.contains("zero"));
  assert.ok(!result.classList.contains("positive"));
  click(minus);
  assert.equal(result.textContent, "-1");
  assert.ok(result.classList.contains("negative"));
  assert.ok(!result.classList.contains("zero"));
  click(plus);
  assert.equal(result.textContent, "0");
});

test("upper limit: +10, disabled plus, warning, reenabled after minus", () => {
  const { result, minus, plus, message } = setup();
  click(plus, 12);
  assert.equal(result.textContent, "10");
  assert.equal(plus.disabled, true);
  assert.equal(minus.disabled, false);
  assert.equal(message.textContent, "вы достигли экстремального значения");
  click(minus);
  assert.equal(result.textContent, "9");
  assert.equal(plus.disabled, false);
  assert.equal(message.textContent, "");
});

test("lower limit: −10, disabled minus, warning, reenabled after plus", () => {
  const { result, minus, plus, message } = setup();
  click(minus, 12);
  assert.equal(result.textContent, "-10");
  assert.equal(minus.disabled, true);
  assert.equal(plus.disabled, false);
  assert.equal(message.textContent, "вы достигли экстремального значения");
  click(plus);
  assert.equal(result.textContent, "-9");
  assert.equal(minus.disabled, false);
  assert.equal(message.textContent, "");
});

test("full traversal from 10 to -10 and back preserves range", () => {
  const { result, minus, plus } = setup();
  click(plus, 10);
  click(minus, 20);
  assert.equal(result.textContent, "-10");
  click(plus, 20);
  assert.equal(result.textContent, "10");
});

test("HTML IDs and CSS required colors, gradients, centering and radius", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "style.css"), "utf8");
  for (const id of ["result", "minus", "plus", "message"]) {
    assert.ok(html.includes('id="' + id + '"'));
  }
  assert.match(css, /\.result\.positive\s*\{[^}]*background-color:\s*yellow/);
  assert.match(css, /\.result\.negative\s*\{[^}]*background-color:\s*green/);
  assert.match(css, /\.result\.zero\s*\{[^}]*background-color:\s*red/);
  assert.match(css, /body\s*\{[^}]*place-items:\s*center[^}]*linear-gradient/);
  assert.match(css, /button\s*\{[^}]*border-radius:\s*5px[^}]*linear-gradient/);
});
