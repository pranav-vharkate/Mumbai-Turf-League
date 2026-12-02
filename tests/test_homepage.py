import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


class TestHomepage:
    """Test suite for the Mumbai Turf League (MTL) Homepage."""

    def test_homepage_title_and_branding(self, driver, base_url, wait):
        driver.get(f"{base_url}/")

        # 1. Verify page title
        assert "Mumbai Turf League (MTL)" in driver.title

        # 2. Verify navbar brand logo and brand name
        brand = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "a.navbar-brand")))
        assert "MTL" in brand.text
        assert "LEAGUE" in brand.text

        logo_img = brand.find_element(By.CSS_SELECTOR, "img.brand-logo-img")
        assert logo_img.is_displayed()
        assert "Logo" in logo_img.get_attribute("src")

    def test_homepage_navigation_links(self, driver, base_url, wait):
        driver.get(f"{base_url}/")

        nav_links = driver.find_elements(By.CSS_SELECTOR, "#navMenu .navbar-nav .nav-link")
        link_texts = [link.text.strip().upper() for link in nav_links]

        expected_links = [
            "HOME",
            "ABOUT US",
            "TOURNAMENTS",
            "TEAMS & PLAYERS",
            "STATS & AWARDS",
            "GALLERY",
            "CONTACT & REGISTER",
        ]
        for exp in expected_links:
            assert exp in link_texts, f"Expected navigation link '{exp}' not found in {link_texts}"

        # Verify clicking a nav link works
        about_link = driver.find_element(By.LINK_TEXT, "ABOUT US") if "ABOUT US" in [l.text.strip() for l in nav_links] else driver.find_element(By.PARTIAL_LINK_TEXT, "About Us")
        about_link.click()

        wait.until(EC.url_contains("aboutUs.html"))
        assert "aboutUs.html" in driver.current_url

    def test_hero_section_and_cta_buttons(self, driver, base_url, wait):
        driver.get(f"{base_url}/")

        # Verify Hero Title
        hero_title = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "h1.hero-title")))
        assert hero_title.text.strip() == "MUMBAI TURF LEAGUE"

        # Verify Hero Badge
        hero_badge = driver.find_element(By.CSS_SELECTOR, ".hero-badge")
        assert "Season 2026 Registration Open" in hero_badge.text

        # Verify CTA buttons
        register_cta = driver.find_element(By.LINK_TEXT, "Register Your Team")
        assert "contact.html" in register_cta.get_attribute("href")

        fixtures_cta = driver.find_element(By.LINK_TEXT, "View Fixtures & Results")
        assert "tournaments.html" in fixtures_cta.get_attribute("href")

    def test_dynamic_tournaments_rendered(self, driver, base_url, wait):
        driver.get(f"{base_url}/")

        # The upcoming tournaments are populated by JS from backend store/API
        grid = wait.until(EC.presence_of_element_located((By.ID, "home-tournaments-grid")))
        
        # Wait until tournament cards appear in the grid
        wait.until(lambda d: len(grid.find_elements(By.CSS_SELECTOR, ".mtl-card")) > 0)
        cards = grid.find_elements(By.CSS_SELECTOR, ".mtl-card")
        assert len(cards) >= 1, "At least one tournament card should be rendered on the homepage"

        card_title = cards[0].find_element(By.CSS_SELECTOR, ".card-title")
        assert len(card_title.text.strip()) > 0

    def test_quick_stats_and_footer(self, driver, base_url, wait):
        driver.get(f"{base_url}/")

        # Quick stats section
        stats_section = wait.until(EC.visibility_of_element_located((By.ID, "home-stats-section")))
        labels = [el.text.strip().upper() for el in stats_section.find_elements(By.CSS_SELECTOR, ".stat-label")]
        assert "REGISTERED TEAMS" in labels
        assert "MATCHES PLAYED" in labels
        assert "TOTAL GOALS" in labels

        # Footer branding
        footer = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "footer.site-footer")))
        assert "MUMBAI TURF LEAGUE" in footer.text
        assert "Mumbai Turf League. All rights reserved." in footer.text
