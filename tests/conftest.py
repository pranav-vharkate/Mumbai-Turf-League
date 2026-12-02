import os
import sys
import time
import subprocess
import urllib.request
import urllib.error
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait

DEFAULT_BASE_URL = "http://127.0.0.1:8000"


def pytest_addoption(parser):
    parser.addoption(
        "--base-url",
        action="store",
        default=os.environ.get("MTL_TEST_BASE_URL", DEFAULT_BASE_URL),
        help="Base URL for the MTL web application (default: http://127.0.0.1:8000)",
    )
    parser.addoption(
        "--headed",
        action="store_true",
        default=False,
        help="Run browser in headed mode (default: headless)",
    )


@pytest.fixture(scope="session")
def base_url(request):
    url = request.config.getoption("--base-url").rstrip("/")
    return url


def is_server_healthy(url, timeout=1.0):
    health_url = f"{url}/api/health/"
    try:
        req = urllib.request.Request(health_url, headers={"User-Agent": "pytest-selenium"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status == 200
    except Exception:
        return False


@pytest.fixture(scope="session")
def ensure_server(base_url):
    """
    Ensures that the Django web application is running before tests execute.
    If the server is not reachable, starts 'python manage.py runserver' automatically.
    """
    if is_server_healthy(base_url):
        yield
        return

    # Server is not running; start it automatically as a subprocess
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    cmd = [sys.executable, "manage.py", "runserver", "127.0.0.1:8000", "--noreload"]
    proc = subprocess.Popen(
        cmd,
        cwd=project_root,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    started = False
    start_time = time.time()
    while time.time() - start_time < 15:
        if is_server_healthy(base_url):
            started = True
            break
        time.sleep(0.5)

    if not started:
        proc.terminate()
        out, err = proc.communicate(timeout=3)
        raise RuntimeError(
            f"Failed to auto-start Django server at {base_url}.\n"
            f"STDOUT: {out.decode('utf-8', errors='ignore')}\n"
            f"STDERR: {err.decode('utf-8', errors='ignore')}"
        )

    try:
        yield
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


@pytest.fixture
def driver(request, ensure_server):
    """
    Initializes a Selenium Chrome WebDriver instance with headless support and standard desktop resolution.
    """
    chrome_options = Options()
    is_headed = request.config.getoption("--headed")
    if not is_headed:
        chrome_options.add_argument("--headless=new")

    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-extensions")
    chrome_options.add_argument("--disable-blink-features=AutomationControlled")

    driver = webdriver.Chrome(options=chrome_options)
    driver.set_window_size(1920, 1080)
    driver.implicitly_wait(5)

    try:
        yield driver
    finally:
        driver.quit()


@pytest.fixture
def wait(driver):
    """Helper fixture for explicit waits up to 10 seconds."""
    return WebDriverWait(driver, 10)
