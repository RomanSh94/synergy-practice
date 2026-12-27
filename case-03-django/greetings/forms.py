from django import forms
from .models import Visitor

class VisitorForm(forms.ModelForm):
    name = forms.CharField(
        label="Ваше имя",
        max_length=100,
        strip=True,
        error_messages={
            "required": "Введите имя.",
            "max_length": "Имя не должно превышать 100 символов.",
        },
        widget=forms.TextInput(attrs={
            "placeholder": "Например, Анна",
            "autocomplete": "off",
        }),
    )

    class Meta:
        model = Visitor
        fields = ["name"]
