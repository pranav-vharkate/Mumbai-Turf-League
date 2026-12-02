import os
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

ADMIN_USERNAME = os.environ.get("MTL_TEST_ADMIN_USERNAME")
ADMIN_PASSWORD = os.environ.get("MTL_TEST_ADMIN_PASSWORD")


class TestDjangoAdmin:
    """Test suite for Django Backend Administration with secret path (/admin_mtl/)."""

    def test_default_admin_url_is_inaccessible(self, driver, base_url, wait):
        # Visiting the standard /admin/ should return 404 / Page not found
        driver.get(f"{base_url}/admin/")
        page_source = driver.page_source.lower()
        assert "not found" in page_source or "404" in page_source or "page not found" in driver.title.lower()

    def test_secret_admin_mtl_login_page_loads(self, driver, base_url, wait):
        driver.get(f"{base_url}/admin_mtl/login/")

        # Verify Django administration header / title
        assert "Django" in driver.title or "Log in" in driver.title

        username_input = wait.until(EC.visibility_of_element_located((By.ID, "id_username")))
        password_input = driver.find_element(By.ID, "id_password")
        submit_btn = driver.find_element(By.CSS_SELECTOR, "input[type='submit']")

        assert username_input.is_displayed()
        assert password_input.is_displayed()
        assert submit_btn.is_displayed()

    @pytest.mark.skipif(
        not ADMIN_USERNAME or not ADMIN_PASSWORD,
        reason="Set MTL_TEST_ADMIN_USERNAME and MTL_TEST_ADMIN_PASSWORD to test admin login.",
    )
    def test_secret_admin_mtl_successful_login(self, driver, base_url, wait):
        driver.get(f"{base_url}/admin_mtl/login/")

        username_input = wait.until(EC.visibility_of_element_located((By.ID, "id_username")))
        password_input = driver.find_element(By.ID, "id_password")
        submit_btn = driver.find_element(By.CSS_SELECTOR, "input[type='submit']")

        username_input.clear()
        username_input.send_keys(ADMIN_USERNAME)
        password_input.clear()
        password_input.send_keys(ADMIN_PASSWORD)
        submit_btn.click()

        # Wait for redirect to /admin_mtl/
        wait.until(EC.url_contains("/admin_mtl/"))

        # Verify Site Administration header and models
        site_header = wait.until(EC.visibility_of_element_located((By.ID, "site-name")))
        assert "Django administration" in site_header.text

        page_content = driver.find_element(By.ID, "content").text
        assert "Tournaments" in page_content or "Backend" in page_content
        assert "Teams" in page_content or "Users" in page_content
