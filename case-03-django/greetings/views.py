from django.shortcuts import render, redirect
from django.views.decorators.http import require_http_methods
from .forms import VisitorForm
from .models import Visitor

@require_http_methods(["GET", "POST"])
def home(request):
    """Принимаем имя, сохраняем и перенаправляем на главную страницу."""
    if request.method == "POST":
        form = VisitorForm(request.POST)
        if form.is_valid():
            visitor = form.save()
            request.session["visitor_id"] = visitor.pk
            return redirect("home")  # После обновления страницы POST не повторяется.
    else:
        form = VisitorForm()

    visitor_id = request.session.get("visitor_id")
    visitor = Visitor.objects.filter(pk=visitor_id).first() if visitor_id else None
    return render(request, "greetings/home.html", {"form": form, "visitor": visitor})
