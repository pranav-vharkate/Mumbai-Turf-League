import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


class TestTournamentsPage:
    """Test suite for Tournaments & Match Fixtures page."""

    def test_tournaments_page_header_and_rulebook(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/tournaments.html")

        # 1. Verify Page Title and Header
        assert "Tournaments & Fixtures" in driver.title
        header = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "h1.display-title")))
        assert "TOURNAMENTS & MATCH FIXTURES" in header.text.upper()

        # 2. Verify Rulebook PDF download button
        rulebook_btn = driver.find_element(By.XPATH, "//button[contains(., 'Download Official Rulebook PDF')]")
        assert rulebook_btn.is_displayed()

    def test_tournaments_list_rendering(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/tournaments.html")

        container = wait.until(EC.presence_of_element_located((By.ID, "tournaments-list-container")))
        # Wait for dynamic cards to render
        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".mtl-card")) > 0)
        cards = container.find_elements(By.CSS_SELECTOR, ".mtl-card")
        assert len(cards) >= 1, "Expected at least one active tournament card"

        first_card = cards[0]
        title = first_card.find_element(By.CSS_SELECTOR, ".card-title")
        assert len(title.text.strip()) > 0

    def test_fixtures_filtering_buttons(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/tournaments.html")

        fixtures_container = wait.until(EC.presence_of_element_located((By.ID, "fixtures-container")))

        # Get all filter buttons
        filter_buttons = driver.find_elements(By.CSS_SELECTOR, ".fixture-filter-btn")
        filter_names = [btn.get_attribute("data-filter") for btn in filter_buttons]
        assert "ALL" in filter_names
        assert "Upcoming" in filter_names
        assert "Live" in filter_names
        assert "Finished" in filter_names

        # Click "Upcoming" filter using scrollIntoView + js click to avoid overlay interception
        upcoming_btn = driver.find_element(By.CSS_SELECTOR, ".fixture-filter-btn[data-filter='Upcoming']")
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", upcoming_btn)
        driver.execute_script("arguments[0].click();", upcoming_btn)
        assert "active" in upcoming_btn.get_attribute("class")

        # Click "Finished" filter
        finished_btn = driver.find_element(By.CSS_SELECTOR, ".fixture-filter-btn[data-filter='Finished']")
        driver.execute_script("arguments[0].click();", finished_btn)
        assert "active" in finished_btn.get_attribute("class")

        # Click back to "ALL"
        all_btn = driver.find_element(By.CSS_SELECTOR, ".fixture-filter-btn[data-filter='ALL']")
        driver.execute_script("arguments[0].click();", all_btn)
        assert "active" in all_btn.get_attribute("class")
