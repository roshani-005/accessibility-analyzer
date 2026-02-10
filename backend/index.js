const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");
const axeCore = require("axe-core");

const app = express();
app.use(cors());
app.use(express.json());

// Scan function
const scanWebsite = async (url) => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"], // Important for Render
  });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle2" });

  // Inject axe-core
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async () => {
    return await axe.run();
  });

  await browser.close();
  return results;
};

// Routes
app.get("/", (req, res) => {
  res.send("Accessibility Analyzer API is running 🚀");
});

app.get("/scan", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "URL is required" });

  try {
    const results = await scanWebsite(url);
    res.json({
      url,
      issues: results.violations.length,
      violations: results.violations || [],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to scan site", details: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

