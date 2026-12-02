# Mumbai Turf League

Django-backed football tournament website for registrations, teams, players, fixtures, gallery items, announcements, and contact messages. MySQL is the documented production database; SQLite can be enabled for local development with `USE_SQLITE=True`.

## Local setup

Install Python 3.11 or newer. For MySQL, install MySQL 8.0 or newer; for SQLite, skip the MySQL setup.

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set a unique Django secret key, your database credentials, and `DJANGO_DEBUG=True` for local development only. To generate a Django secret key, run:

```powershell
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

For MySQL, first edit the placeholder password in [database/schema.sql](database/schema.sql), then run that SQL using a MySQL account allowed to create databases and users. Set the same password and database settings in `.env`. For local SQLite development, set `USE_SQLITE=True` in `.env`.

Initialize the database and create your own administrator account:

```powershell
python manage.py migrate
python manage.py seed_db
python manage.py createsuperuser
python manage.py runserver
```

Open `http://127.0.0.1:8000/` for the site and `http://127.0.0.1:8000/admin_mtl/` for Django administration. The separate page at `/pages/admin.html` is a client-side demo backed by browser storage, not a secure admin interface; use Django administration for real data.

## Tests

Install the test dependencies with `python -m pip install -r requirements-dev.txt`. The Selenium tests start the Django server if it is not already running and require Chrome/Chromium. Set `MTL_TEST_ADMIN_USERNAME` and `MTL_TEST_ADMIN_PASSWORD` in your environment to run the Django admin login test; that test is skipped if they are unset. Run the suite with:

```powershell
python -m pytest
```

## Upload to GitHub

1. Create a **new empty repository** on GitHub (do not initialize it with a README, license, or `.gitignore`).
2. In PowerShell, go to this project folder and check that local-only files are ignored:

   ```powershell
   git check-ignore -v .env .venv db.sqlite3 database/mtl_database_dump.sql
   ```

3. Initialize Git, review the staged file list, and commit:

   ```powershell
   git init
   git add .
   git status
   ```

   Confirm `.env`, `.venv`, `db.sqlite3`, and `database/mtl_database_dump.sql` are **not** listed before continuing.

   ```powershell
   git commit -m "Initial project upload"
   git branch -M main
   ```

4. Replace the placeholders below with your GitHub username and repository name, then add the remote and push:

   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

If Git asks you to authenticate, follow its browser sign-in flow or use a GitHub personal access token through Git Credential Manager; do not put credentials in the remote URL.

Never commit `.env`, local databases, the ignored SQL database dump, or passwords. If a credential was ever pushed to a public repository, rotate it immediately.

## API

- `GET /api/health/`
- `GET /api/tournaments/`, `/api/teams/`, `/api/fixtures/`, `/api/gallery/`, `/api/announcements/`
- `POST /api/registrations/` and `/api/contact-messages/` (CSRF-protected)
- `POST /api/tournaments/<id>/generate-fixtures/` (Staff only)

Host the static website and `/api` under the same HTTPS domain (for example, with Nginx reverse proxying `/api/` and `/admin_mtl/` to Django). Set `DJANGO_HTTPS_ONLY=True` on that live server; it enables secure cookies and HTTP-to-HTTPS redirects. Set `DJANGO_DEBUG=False`, a strong `DJANGO_SECRET_KEY`, and production `DJANGO_ALLOWED_HOSTS` values before deployment.
