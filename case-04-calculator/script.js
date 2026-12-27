"use strict";

// Каждая из четырёх операций реализована отдельной функцией.
function sum(a, b) { return a + b; }
function difference(a, b) { return a - b; }
function product(a, b) { return a * b; }
function quotient(a, b) {
  if (b === 0) {
    throw new Error("На ноль делить нельзя.");
  }
  return a / b;
}

// Принимаем обычные десятичные числа, знак и научную запись.
// Запятая тоже разрешена в качестве десятичного разделителя.
function parseInput(value) {
  const text = value.trim().replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) {
    return null;
  }

  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

const firstInput = document.getElementById("first");
const secondInput = document.getElementById("second");
const result = document.getElementById("result");

function showError(message) {
  result.classList.add("error");
  result.textContent = message;
}

function calculate(operation) {
  const a = parseInput(firstInput.value);
  const b = parseInput(secondInput.value);
  firstInput.setAttribute("aria-invalid", String(a === null));
  secondInput.setAttribute("aria-invalid", String(b === null));

  if (a === null || b === null) {
    showError("Ошибка: введите два корректных числа.");
    return;
  }

  try {
    const value = operation(a, b);
    if (!Number.isFinite(value)) {
      showError("Ошибка: результат выходит за допустимый диапазон чисел.");
      return;
    }
    result.classList.remove("error");
    result.textContent = String(value);
  } catch (error) {
    showError("Ошибка: " + error.message);
  }
}

// Обработчики событий связывают кнопки с математическими функциями.
document.getElementById("sum").addEventListener("click", () => calculate(sum));
document.getElementById("difference").addEventListener("click", () => calculate(difference));
document.getElementById("product").addEventListener("click", () => calculate(product));
document.getElementById("quotient").addEventListener("click", () => calculate(quotient));
