from django.db import models

class Visitor(models.Model):
    """Единственное поле модели — имя; Django добавляет технический id."""
    name = models.CharField(max_length=100)
