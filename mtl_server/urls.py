from django.conf import settings
from django.contrib import admin
from django.http import FileResponse, Http404
from django.urls import include, path

urlpatterns = [
    path("admin_mtl/", admin.site.urls),
    path("api/", include("backend.urls")),
]

# Convenient same-origin development server for the existing static website.
# A production web server should serve these files directly instead.
if settings.DEBUG:
    from django.views.static import serve
    from django.urls import re_path

    def homepage(request):
        index = settings.BASE_DIR / "index.html"
        if not index.exists():
            raise Http404
        return FileResponse(index.open("rb"), content_type="text/html")

    urlpatterns += [
        path("", homepage),
        path("index.html", homepage),
        re_path(r"^(?P<path>(?:css|js|images|pages)/.*)$", serve, {"document_root": settings.BASE_DIR}),
    ]
