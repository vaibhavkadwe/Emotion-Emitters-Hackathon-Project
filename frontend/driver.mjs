import { chromium } from 'playwright';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5173');
  
  // Dashboard tab
  console.log('--- Risk Dashboard ---');
  console.log(await page.textContent('h1'));
  
  // Commissioning tab
  await page.click('a[href="/commissioning"]');
  await page.waitForTimeout(1000);
  console.log('--- Commissioning Console ---');
  console.log(await page.textContent('h1'));
  
  // Report tab
  await page.click('a[href="/report"]');
  await page.waitForTimeout(1000);
  console.log('--- Report ---');
  console.log(await page.textContent('h1'));
  
  // Console errors
  console.log('--- Console Errors ---');
  // Just log first few if any
  await browser.close();
})();
