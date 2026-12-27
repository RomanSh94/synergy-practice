"""Воспроизводимые тесты: даты проверки передаются явно."""
from datetime import date
import unittest
from unittest.mock import patch
from main import weekday, is_leap, age, star_date, read_birthday


class BirthdayTests(unittest.TestCase):
    def test_weekday(self):
        self.assertEqual(weekday(date(2024, 2, 29)), "четверг")
        self.assertEqual(weekday(date(2000, 1, 1)), "суббота")

    def test_leap_year(self):
        self.assertTrue(is_leap(2000))
        self.assertFalse(is_leap(1900))
        self.assertTrue(is_leap(2024))
        self.assertFalse(is_leap(2023))

    def test_age(self):
        birthday = date(2000, 12, 27)
        self.assertEqual(age(birthday, date(2026, 12, 26)), 25)
        self.assertEqual(age(birthday, date(2026, 12, 27)), 26)
        self.assertEqual(age(birthday, date(2026, 12, 28)), 26)

    def test_february_29(self):
        birthday = date(2000, 2, 29)
        self.assertEqual(age(birthday, date(2025, 2, 28)), 24)
        self.assertEqual(age(birthday, date(2025, 3, 1)), 25)

    def test_future_date(self):
        with self.assertRaises(ValueError):
            age(date(2027, 1, 1), date(2026, 12, 27))

    def test_star_date(self):
        rows = star_date(date(2000, 1, 1)).splitlines()
        self.assertEqual(len(rows), 5)
        self.assertEqual(rows[0], "***  *    ***  *    *** *** *** ***")
        self.assertEqual({len(row) for row in rows}, {35})
        self.assertTrue(all(set(row) <= {" ", "*"} for row in rows))

    def test_invalid_calendar_date_reprompts(self):
        with patch("builtins.input", side_effect=["31", "2", "2000", "29", "2", "2000"]):
            with patch("builtins.print"):
                self.assertEqual(read_birthday(), date(2000, 2, 29))


if __name__ == "__main__":
    unittest.main()
