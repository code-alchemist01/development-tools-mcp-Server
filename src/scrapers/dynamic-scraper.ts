import { chromium, type Browser } from 'playwright';
import type { ScrapingConfig, ScrapedData, TableData } from '../types/index.js';
import { Validators } from '../utils/validators.js';

export class DynamicScraper {
  private browser: Browser | null = null;

  /**
   * Get or create browser instance
   */
  private async getBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await chromium.launch({
        headless: true,
      });
    }
    return this.browser;
  }

  /**
   * Close browser
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Scrape dynamic content (JavaScript rendered)
   */
  async scrapeDynamicContent(config: ScrapingConfig): Promise<ScrapedData> {
    const validation = Validators.validateScrapingConfig(config);
    if (!validation.valid) {
      throw new Error(`Invalid scraping config: ${validation.errors.join(', ')}`);
    }

    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      // Set headers if provided
      if (config.headers) {
        await page.setExtraHTTPHeaders(config.headers);
      }

      // Navigate to URL
      await page.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });

      // Wait for selector if specified
      if (config.waitForSelector) {
        await page.waitForSelector(config.waitForSelector, {
          timeout: config.waitForTimeout || 10000,
        });
      }

      // Wait for additional time if specified
      if (config.waitFor) {
        await page.waitForTimeout(parseInt(config.waitFor) || 1000);
      }

      // Extract content
      const title = await page.title();
      const text = await page.evaluate(() => {
        return document.body.innerText.replace(/\s+/g, ' ').trim();
      });
      const html = await page.content();

      // Extract links
      const links = await page.evaluate(() => {
        const linkElements = Array.from(document.querySelectorAll('a[href]'));
        return linkElements
          .map((el) => {
            try {
              return new URL((el as HTMLAnchorElement).href).href;
            } catch {
              return null;
            }
          })
          .filter((url): url is string => url !== null);
      });

      // Extract images
      const images = await page.evaluate(() => {
        const imgElements = Array.from(document.querySelectorAll('img[src]'));
        return imgElements
          .map((el) => {
            try {
              return new URL((el as HTMLImageElement).src).href;
            } catch {
              return null;
            }
          })
          .filter((url): url is string => url !== null);
      });

      // Extract tables
      const tables = await page.evaluate((): TableData[] => {
        const tableElements = Array.from(document.querySelectorAll('table'));
        return tableElements.map((table: Element) => {
          const tableData: TableData = {
            headers: [],
            rows: [],
          };

          // Extract caption
          const caption = table.querySelector('caption');
          if (caption) {
            tableData.caption = caption.textContent?.trim() || '';
          }

          // Extract headers
          const headerCells = table.querySelectorAll('thead th, thead td, tr:first-child th, tr:first-child td');
          headerCells.forEach((cell: Element) => {
            tableData.headers.push(cell.textContent?.trim() || '');
          });

          // Extract rows
          const rows = table.querySelectorAll('tbody tr, tr');
          rows.forEach((row: Element, index: number) => {
            // Skip first row if it's used as headers
            if (index === 0 && tableData.headers.length > 0) {
              return;
            }
            const rowData: string[] = [];
            row.querySelectorAll('td, th').forEach((cell: Element) => {
              rowData.push(cell.textContent?.trim() || '');
            });
            if (rowData.length > 0) {
              tableData.rows.push(rowData);
            }
          });

          return tableData;
        });
      });

      return {
        url: config.url,
        title,
        text,
        html,
        links: [...new Set(links)],
        images: [...new Set(images)],
        tables,
        scrapedAt: new Date(),
      };
    } finally {
      await page.close();
    }
  }

  /**
   * Scrape with user interaction (click, scroll, etc.)
   */
  async scrapeWithInteraction(
    config: ScrapingConfig,
    interactions: Array<{ type: 'click' | 'scroll' | 'wait'; selector?: string; timeout?: number }>
  ): Promise<ScrapedData> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      if (config.headers) {
        await page.setExtraHTTPHeaders(config.headers);
      }

      await page.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });

      // Perform interactions
      for (const interaction of interactions) {
        switch (interaction.type) {
          case 'click':
            if (interaction.selector) {
              await page.click(interaction.selector);
              await page.waitForTimeout(interaction.timeout || 1000);
            }
            break;
          case 'scroll':
            await page.evaluate(() => {
              if (typeof window !== 'undefined' && document.body) {
                window.scrollTo(0, document.body.scrollHeight);
              }
            });
            await page.waitForTimeout(interaction.timeout || 1000);
            break;
          case 'wait':
            await page.waitForTimeout(interaction.timeout || 1000);
            break;
        }
      }

      // Extract content after interactions
      const title = await page.title();
      const text = await page.evaluate(() => {
        return document.body.innerText.replace(/\s+/g, ' ').trim();
      });
      const html = await page.content();

      return {
        url: config.url,
        title,
        text,
        html,
        scrapedAt: new Date(),
      };
    } finally {
      await page.close();
    }
  }

  /**
   * Take screenshot of page
   */
  async screenshotPage(config: ScrapingConfig, options?: { fullPage?: boolean; path?: string }): Promise<Buffer> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });

      if (config.waitForSelector) {
        await page.waitForSelector(config.waitForSelector);
      }

      const screenshot = await page.screenshot({
        fullPage: options?.fullPage || false,
        path: options?.path,
      });

      return screenshot as Buffer;
    } finally {
      await page.close();
    }
  }

  /**
   * Wait for element and extract content
   */
  async waitForElement(config: ScrapingConfig, selector: string): Promise<string> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });

      await page.waitForSelector(selector, {
        timeout: config.waitForTimeout || 10000,
      });

      const text = await page.textContent(selector);
      return text || '';
    } finally {
      await page.close();
    }
  }

  /**
   * Extract content after clicking an element
   */
  async extractAfterClick(config: ScrapingConfig, clickSelector: string, extractSelector: string): Promise<string> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });

      await page.click(clickSelector);
      await page.waitForTimeout(1000);

      await page.waitForSelector(extractSelector, {
        timeout: config.waitForTimeout || 10000,
      });

      const text = await page.textContent(extractSelector);
      return text || '';
    } finally {
      await page.close();
    }
  }
}

