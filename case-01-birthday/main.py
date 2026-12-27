"""День недели, високосность, возраст и дата на звёздочном табло."""
import calendar
from datetime import date

WEEKDAYS = (
    "понедельник", "вторник", "среда", "четверг",
    "пятница", "суббота", "воскресенье",
)
# Каждая цифра занимает 5 строк и 3 столбца. Пробел означает пустую ячейку.
DIGITS = {
    "0": ("***", "* *", "* *", "* *", "***"),
    "1": (" * ", "** ", " * ", " * ", "***"),
    "2": ("***", "  *", "***", "*  ", "***"),
    "3": ("***", "  *", "***", "  *", "***"),
    "4": ("* *", "* *", "***", "  *", "  *"),
    "5": ("***", "*  ", "***", "  *", "***"),
    "6": ("***", "*  ", "***", "* *", "***"),
    "7": ("***", "  *", "  *", "  *", "  *"),
    "8": ("***", "* *", "***", "* *", "***"),
    "9": ("***", "* *", "***", "  *", "***"),
}


def weekday(birthday: date) -> str:
    """date.weekday() возвращает число от 0 (понедельник) до 6."""
    return WEEKDAYS[birthday.weekday()]


def is_leap(year: int) -> bool:
    """Високосный год кратен 4, кроме вековых годов, не кратных 400."""
    return calendar.isleap(year)


def age(birthday: date, today: date | None = None) -> int:
    """Количество полных лет на текущую или переданную дату."""
    today = today if today is not None else date.today()
    if birthday > today:
        raise ValueError("Дата рождения не может быть в будущем.")
    # Если день рождения в этом году ещё не прошёл, вычитаем один год.
    return today.year - birthday.year - (
        (today.month, today.day) < (birthday.month, birthday.day)
    )


def star_date(birthday: date) -> str:
    """Рисуем каждую строку даты дд мм гггг, разделяя группы цифр."""
    groups = (
        f"{birthday.day:02d}", f"{birthday.month:02d}",
        f"{birthday.year:04d}",
    )
    return "\n".join(
        "   ".join(" ".join(DIGITS[digit][row] for digit in group)
                   for group in groups)
        for row in range(5)
    )


def read_birthday() -> date:
    """Запрашиваем три части даты; datetime.date проверяет календарь."""
    while True:
        try:
            day = int(input("Введите день рождения: "))
            month = int(input("Введите месяц рождения: "))
            year = int(input("Введите год рождения: "))
            result = date(year, month, day)
            if result > date.today():
                raise ValueError("Дата рождения не может быть в будущем.")
            return result
        except ValueError as error:
            print(f"Некорректная дата: {error}. Попробуйте ещё раз.")


def main() -> None:
    try:
        birthday = read_birthday()
    except (EOFError, KeyboardInterrupt):
        print("\nВвод завершён.")
        return
    print(f"День недели: {weekday(birthday)}")
    print(f"Високосный год: {'да' if is_leap(birthday.year) else 'нет'}")
    print(f"Полных лет: {age(birthday)}")
    print(f"Дата рождения: {birthday.day:02d} {birthday.month:02d} {birthday.year:04d}")
    print(star_date(birthday))


if __name__ == "__main__":
    main()
