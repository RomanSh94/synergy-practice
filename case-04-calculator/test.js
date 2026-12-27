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
  for (const id of ["first", "second", "result", "sum", "difference", "product", "quotient"]) {
    const classes = new Set();
    const handlers = {};
    const attributes = {};
    elements[id] = {
      value: "",
      textContent: "",
      classList: {
        add: (...items) => items.forEach(item => classes.add(item)),
        remove: (...items) => items.forEach(item => classes.delete(item)),
        contains: item => classes.has(item),
      },
      setAttribute: (name, value) => { attributes[name] = value; },
      getAttribute: name => attributes[name],
      addEventListener: (type, handler) => { handlers[type] = handler; },
      click: () => handlers.click(),
    };
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "script.js"), "utf8"), {
    document: { getElementById: id => elements[id] },
  });
  return elements;
}

function calculate(elements, first, second, operation) {
  elements.first.value = first;
  elements.second.value = second;
  elements[operation].click();
  return elements.result.textContent;
}

test("initial result is empty", () => {
  assert.equal(setup().result.textContent, "");
});

test("sum, difference, product and quotient through button handlers", () => {
  const e = setup();
  assert.equal(calculate(e, "8", "2", "sum"), "10");
  assert.equal(calculate(e, "8", "2", "difference"), "6");
  assert.equal(calculate(e, "8", "2", "product"), "16");
  assert.equal(calculate(e, "8", "2", "quotient"), "4");
});

test("decimals, signs, comma, whitespace and scientific notation", () => {
  const e = setup();
  assert.equal(calculate(e, " -1,5 ", "+2.25", "sum"), "0.75");
  assert.equal(calculate(e, ".5", "2.", "product"), "1");
  assert.equal(calculate(e, "1e2", "2e1", "quotient"), "5");
  assert.equal(calculate(e, "-7", "-2", "difference"), "-5");
});

test("zero and negative numbers are valid inputs", () => {
  const e = setup();
  assert.equal(calculate(e, "0", "-2", "quotient"), "0");
  assert.equal(calculate(e, "-8", "2", "quotient"), "-4");
  assert.equal(e.result.classList.contains("error"), false);
});

test("empty, whitespace and non-numeric inputs are rejected", () => {
  const e = setup();
  for (const bad of ["", "  ", "abc", "1abc", "0x10", "1,2.3", "Infinity", "NaN", "1e309"]) {
    assert.equal(calculate(e, bad, "1", "sum"), "Ошибка: введите два корректных числа.");
    assert.equal(e.first.getAttribute("aria-invalid"), "true");
    assert.equal(e.second.getAttribute("aria-invalid"), "false");
    assert.ok(e.result.classList.contains("error"));
  }
  assert.match(calculate(e, "2", "буквы", "sum"), /^Ошибка/);
  assert.equal(e.second.getAttribute("aria-invalid"), "true");
});

test("division by either sign of zero is rejected", () => {
  const e = setup();
  for (const zero of ["0", "-0", "0.0"]) {
    assert.equal(calculate(e, "4", zero, "quotient"), "Ошибка: На ноль делить нельзя.");
  }
});

test("nonfinite arithmetic result and subsequent recovery", () => {
  const e = setup();
  assert.equal(calculate(e, "1e308", "1e308", "product"),
    "Ошибка: результат выходит за допустимый диапазон чисел.");
  assert.equal(calculate(e, "2", "3", "sum"), "5");
  assert.equal(e.result.classList.contains("error"), false);
  assert.equal(e.first.getAttribute("aria-invalid"), "false");
  assert.equal(e.second.getAttribute("aria-invalid"), "false");
});

test("HTML includes required two inputs, buttons and empty output", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.equal((html.match(/<input\b/g) || []).length, 2);
  assert.equal((html.match(/<button\b/g) || []).length, 4);
  for (const label of ["сумма", "разность", "произведение", "деление"]) {
    assert.ok(html.includes(">" + label + "</button>"));
  }
  assert.match(html, /<output\b[^>]*><\/output>/);
});
