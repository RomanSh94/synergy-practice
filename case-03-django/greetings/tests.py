from django.test import Client, TestCase
from .models import Visitor

class GreetingTests(TestCase):
    def test_get_home(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'name="csrfmiddlewaretoken"')
        self.assertContains(response, ">Submit</button>")
        self.assertEqual(Visitor.objects.count(), 0)

    def test_valid_name_saved_and_rendered(self):
        response = self.client.post("/", {"name": "  Анна  "}, follow=True)
        self.assertEqual(response.redirect_chain, [("/", 302)])
        self.assertEqual(Visitor.objects.count(), 1)
        self.assertEqual(Visitor.objects.get().name, "Анна")
        self.assertContains(response, "Здравствуйте, Анна!")

    def test_refresh_does_not_duplicate_post(self):
        self.client.post("/", {"name": "Анна"}, follow=True)
        self.client.get("/")
        self.assertEqual(Visitor.objects.count(), 1)

    def test_blank_invalid(self):
        response = self.client.post("/", {"name": ""})
        self.assertContains(response, "Введите имя.")
        self.assertEqual(Visitor.objects.count(), 0)

    def test_whitespace_invalid(self):
        response = self.client.post("/", {"name": "  "})
        self.assertContains(response, "Введите имя.")
        self.assertEqual(Visitor.objects.count(), 0)

    def test_long_invalid(self):
        response = self.client.post("/", {"name": "а" * 101})
        self.assertContains(response, "Имя не должно превышать 100 символов.")
        self.assertEqual(Visitor.objects.count(), 0)

    def test_csrf_rejects_missing_token(self):
        csrf_client = Client(enforce_csrf_checks=True)
        csrf_client.get("/")
        response = csrf_client.post("/", {"name": "Анна"})
        self.assertEqual(response.status_code, 403)
        self.assertEqual(Visitor.objects.count(), 0)

    def test_csrf_accepts_matching_token(self):
        csrf_client = Client(enforce_csrf_checks=True)
        csrf_client.get("/")
        token = csrf_client.cookies["csrftoken"].value
        response = csrf_client.post(
            "/", {"name": "Анна", "csrfmiddlewaretoken": token}, follow=True,
        )
        self.assertContains(response, "Здравствуйте, Анна!")
        self.assertEqual(Visitor.objects.count(), 1)

    def test_escaping_untrusted_name(self):
        response = self.client.post("/", {"name": "<script>alert(1)</script>"}, follow=True)
        self.assertContains(response, "&lt;script&gt;alert(1)&lt;/script&gt;")
        self.assertNotContains(response, "<script>alert(1)</script>")

    def test_other_browser_does_not_see_greeting(self):
        self.client.post("/", {"name": "Анна"})
        response = Client().get("/")
        self.assertNotContains(response, "Здравствуйте, Анна!")
