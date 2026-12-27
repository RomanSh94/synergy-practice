"use strict";

const MIN_VALUE = -10;
const MAX_VALUE = 10;
let count = 0;

const result = document.getElementById("result");
const minusButton = document.getElementById("minus");
const plusButton = document.getElementById("plus");
const message = document.getElementById("message");

// Обновляем результат, цвет, доступность кнопок и предупреждение.
function render() {
  result.textContent = String(count);
  result.classList.remove("positive", "negative", "zero");

  if (count > 0) {
    result.classList.add("positive");
  } else if (count < 0) {
    result.classList.add("negative");
  } else {
    result.classList.add("zero");
  }

  minusButton.disabled = count <= MIN_VALUE;
  plusButton.disabled = count >= MAX_VALUE;
  message.textContent =
    minusButton.disabled || plusButton.disabled
      ? "вы достигли экстремального значения"
      : "";
}

// Даже при программном вызове счётчик не выйдет за заданные пределы.
function changeCount(delta) {
  const next = count + delta;
  if (next < MIN_VALUE || next > MAX_VALUE) {
    return;
  }

  count = next;
  render();
}

plusButton.addEventListener("click", () => changeCount(1));
minusButton.addEventListener("click", () => changeCount(-1));

render();
