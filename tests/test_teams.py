import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC


class TestTeamsPage:
    """Test suite for Teams & Players directory."""

    def test_teams_directory_rendering(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/teams.html")

        # 1. Page title and heading (case-insensitive due to CSS uppercase)
        assert "Teams & Players" in driver.title
        heading = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "h1.display-title")))
        assert "TEAMS & PLAYER PROFILES" in heading.text.upper()

        # 2. Check teams container
        container = wait.until(EC.presence_of_element_located((By.ID, "teams-grid-container")))
        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".mtl-card")) > 0)
        cards = container.find_elements(By.CSS_SELECTOR, ".mtl-card")
        assert len(cards) >= 1, "Expected at least one approved team card"

        # Check card elements
        card = cards[0]
        assert "Official MTL Squad" in card.text
        assert "CAPTAIN:" in card.text

    def test_teams_search_filtering(self, driver, base_url, wait):
        driver.get(f"{base_url}/pages/teams.html")

        search_input = wait.until(EC.visibility_of_element_located((By.ID, "team-search-input")))
        container = driver.find_element(By.ID, "teams-grid-container")

        # Wait for initial cards to load
        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".mtl-card")) > 0)
        initial_count = len(container.find_elements(By.CSS_SELECTOR, ".mtl-card"))

        # Test search with a non-existent query
        non_existent_query = "XYZ_NON_EXISTENT_TEAM_123"
        search_input.clear()
        search_input.send_keys(non_existent_query)

        wait.until(lambda d: f'No teams found matching "{non_existent_query}"' in container.text)
        assert f'No teams found matching "{non_existent_query}"' in container.text

        # Clear search input
        search_input.send_keys(Keys.CONTROL + "a")
        search_input.send_keys(Keys.BACKSPACE)
        search_input.clear()

        # Verify cards return
        wait.until(lambda d: len(container.find_elements(By.CSS_SELECTOR, ".mtl-card")) == initial_count)
        assert len(container.find_elements(By.CSS_SELECTOR, ".mtl-card")) == initial_count
