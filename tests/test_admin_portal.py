import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


class TestAdminPortal:
    """Test suite for Client-side Admin Portal (/pages/admin.html)."""

    def test_admin_portal_login_overlay_present(self, driver, base_url, wait):
        # Clear any prior session storage before test
        driver.get(f"{base_url}/pages/admin.html")
        driver.execute_script("sessionStorage.clear();")
        driver.get(f"{base_url}/pages/admin.html")

        assert "Admin Panel" in driver.title

        overlay = wait.until(EC.visibility_of_element_located((By.ID, "admin-login-overlay")))
        assert overlay.is_displayed()

        main_content = driver.find_element(By.ID, "admin-main-content")
        assert not main_content.is_displayed()

    def test_admin_portal_incorrect_password(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/admin.html")
        driver.execute_script("sessionStorage.clear();")
        driver.get(f"{base_url}/pages/admin.html")

        password_input = wait.until(EC.visibility_of_element_located((By.ID, "admin-password-input")))
        password_input.clear()
        password_input.send_keys("wrong_password_999")

        login_form = driver.find_element(By.ID, "admin-login-form")
        submit_btn = login_form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_btn.click()

        # Toast notification for incorrect password
        toast_container = wait.until(EC.presence_of_element_located((By.ID, "mtl-toast-container")))
        wait.until(lambda d: "incorrect" in toast_container.text.lower())
        assert "incorrect" in toast_container.text.lower()

        # Main content remains hidden
        main_content = driver.find_element(By.ID, "admin-main-content")
        assert not main_content.is_displayed()

    def test_admin_portal_successful_login(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/admin.html")
        driver.execute_script("sessionStorage.clear();")
        driver.get(f"{base_url}/pages/admin.html")

        password_input = wait.until(EC.visibility_of_element_located((By.ID, "admin-password-input")))
        password_input.clear()
        password_input.send_keys("admin123")

        login_form = driver.find_element(By.ID, "admin-login-form")
        submit_btn = login_form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_btn.click()

        # Wait for dashboard to unlock
        main_content = wait.until(EC.visibility_of_element_located((By.ID, "admin-main-content")))
        assert main_content.is_displayed()

        # Overlay is now hidden
        overlay = driver.find_element(By.ID, "admin-login-overlay")
        assert not overlay.is_displayed()
