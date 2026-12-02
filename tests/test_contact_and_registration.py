import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


class TestContactAndRegistration:
    """Test suite for Team Registration and Contact page."""

    def test_contact_page_structure_and_map(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/contact.html")

        # Page title and heading
        assert "Team Registration & Contact" in driver.title
        heading = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "h1.display-title")))
        assert "TEAM REGISTRATION & CONTACT" in heading.text.upper()

        # Map container check
        map_el = wait.until(EC.presence_of_element_located((By.ID, "mtl-map-container")))
        assert map_el.is_displayed()

    def test_dynamic_player_roster_inputs(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/contact.html")

        container = wait.until(EC.presence_of_element_located((By.ID, "dynamic-players-container")))
        add_btn = driver.find_element(By.ID, "btn-add-player-row")

        # Initial default 5 players for standard 5-a-side
        initial_rows = container.find_elements(By.CSS_SELECTOR, ".player-input-row")
        assert len(initial_rows) == 5

        # Scroll to Add Player button and click
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", add_btn)
        driver.execute_script("arguments[0].click();", add_btn)

        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".player-input-row")) == 6)
        updated_rows = container.find_elements(By.CSS_SELECTOR, ".player-input-row")
        assert len(updated_rows) == 6

        # Remove the added 6th player
        remove_btns = container.find_elements(By.CSS_SELECTOR, ".btn-remove-player")
        assert len(remove_btns) >= 1
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", remove_btns[-1])
        driver.execute_script("arguments[0].click();", remove_btns[-1])

        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".player-input-row")) == 5)
        assert len(container.find_elements(By.CSS_SELECTOR, ".player-input-row")) == 5

    def test_tournament_selection_dropdown(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/contact.html")

        select = wait.until(EC.presence_of_element_located((By.ID, "reg-tournament-select")))
        # Wait for tournaments to be populated into dropdown options
        wait.until(lambda d: len(select.find_elements(By.TAG_NAME, "option")) > 1)
        options = select.find_elements(By.TAG_NAME, "option")
        option_texts = [opt.text for opt in options]

        assert len(options) >= 2
        assert "Select Tournament..." in option_texts[0]

    def test_general_inquiry_form_submission(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/contact.html")

        form = wait.until(EC.presence_of_element_located((By.ID, "contact-us-form")))
        name_input = driver.find_element(By.ID, "contact-name")
        email_input = driver.find_element(By.ID, "contact-email")
        message_input = driver.find_element(By.ID, "contact-message")

        # Scroll to contact form
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", form)

        # Fill contact form
        test_name = "Selenium Tester"
        name_input.send_keys(test_name)
        email_input.send_keys("selenium.tester@example.com")
        message_input.send_keys("Automated test inquiry regarding upcoming turf tournament schedule.")

        # Submit inquiry form
        submit_btn = form.find_element(By.CSS_SELECTOR, "button[type='submit']")
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", submit_btn)
        driver.execute_script("arguments[0].click();", submit_btn)

        # Toast notification appears
        toast_container = wait.until(EC.presence_of_element_located((By.ID, "mtl-toast-container")))
        wait.until(lambda d: test_name in toast_container.text or "message" in toast_container.text.lower())
        assert test_name in toast_container.text or "message" in toast_container.text.lower()
