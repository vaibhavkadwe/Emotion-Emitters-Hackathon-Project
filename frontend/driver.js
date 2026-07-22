const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5173');
  
  // Dashboard tab
  console.log('--- Risk Dashboard ---');
  console.log(await page.textContent('h1')); // Page Title
  console.log(await page.textContent('main')); // Main content
  
  // Commissioning tab
  await page.click('a[href="/commissioning"]');
  await page.waitForTimeout(500);
  console.log('--- Commissioning Console ---');
  console.log(await page.textContent('h1'));
  
  // Report tab
  await page.click('a[href="/report"]');
  await page.waitForTimeout(500);
  console.log('--- Report ---');
  console.log(await page.textContent('h1'));
  
  // Console errors
  console.log('--- Console Errors ---');
  page.on('console', msg => console.log('Console:', msg.text()));
  page.on('pageerror', err => console.log('Page error:', err.toString()));
  
  await browser.close();
})();
