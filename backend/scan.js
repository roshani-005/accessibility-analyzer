const puppeteer = require("puppeteer");
const { AxePuppeteer } = require("@axe-core/puppeteer");

async function scanWebsite(url) {
  let browser;
  try {
    // ✅ Launch Puppeteer safely for Render
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    });

    const page = await browser.newPage();

    // ✅ Optional: set a timeout to avoid freezing
    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    // ✅ Run Axe accessibility scan
    const results = await new AxePuppeteer(page).analyze();

    await browser.close();
    return results;
  } catch (error) {
    if (browser) await browser.close();
    console.error("Error during scanning:", error.message);
    throw new Error(
      "Unable to scan this website. It may block bots or be invalid."
    );
  }
}

module.exports = scanWebsite;
