import * as cheerio from 'cheerio';
import axios from 'axios';
import type { ScrapedData, ScrapingConfig, TableData } from '../types/index.js';
import { Validators } from '../utils/validators.js';

export class StaticScraper {
  /**
   * Scrape HTML content from URL
   */
  async scrapeHTML(config: ScrapingConfig): Promise<ScrapedData> {
    const validation = Validators.validateScrapingConfig(config);
    if (!validation.valid) {
      throw new Error(`Invalid scraping config: ${validation.errors.join(', ')}`);
    }

    try {
      const response = await axios.get(config.url, {
        headers: config.headers || {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: config.timeout || 30000,
        maxRedirects: config.maxRedirects || 5,
        validateStatus: (status) => status < 500,
      });

      const $ = cheerio.load(response.data);
      const title = $('title').text().trim();
      const text = $('body').text().replace(/\s+/g, ' ').trim();
      const html = response.data;

      // Extract links
      const links: string[] = [];
      $('a[href]').each((_, element) => {
        const href = $(element).attr('href');
        if (href) {
          try {
            const url = new URL(href, config.url);
            links.push(url.href);
          } catch {
            // Invalid URL, skip
          }
        }
      });

      // Extract images
      const images: string[] = [];
      $('img[src]').each((_, element) => {
        const src = $(element).attr('src');
        if (src) {
          try {
            const url = new URL(src, config.url);
            images.push(url.href);
          } catch {
            // Invalid URL, skip
          }
        }
      });

      // Extract tables
      const tables: TableData[] = [];
      $('table').each((_, tableElement) => {
        const table: TableData = {
          headers: [],
          rows: [],
        };

        // Extract caption
        const caption = $(tableElement).find('caption').text().trim();
        if (caption) {
          table.caption = caption;
        }

        // Extract headers
        $(tableElement)
          .find('thead th, thead td, tr:first-child th, tr:first-child td')
          .each((_, header) => {
            table.headers.push($(header).text().trim());
          });

        // Extract rows
        $(tableElement)
          .find('tbody tr, tr')
          .each((_, row) => {
            const rowData: string[] = [];
            $(row)
              .find('td, th')
              .each((_, cell) => {
                rowData.push($(cell).text().trim());
              });
            if (rowData.length > 0) {
              table.rows.push(rowData);
            }
          });

        if (table.headers.length > 0 || table.rows.length > 0) {
          tables.push(table);
        }
      });

      return {
        url: config.url,
        title,
        text,
        html,
        links: [...new Set(links)], // Remove duplicates
        images: [...new Set(images)], // Remove duplicates
        tables,
        scrapedAt: new Date(),
      };
    } catch (error) {
      throw new Error(`Failed to scrape ${config.url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Extract text from HTML
   */
  async extractText(config: ScrapingConfig): Promise<string> {
    const data = await this.scrapeHTML(config);
    return data.text || '';
  }

  /**
   * Extract links from HTML
   */
  async extractLinks(config: ScrapingConfig): Promise<string[]> {
    const data = await this.scrapeHTML(config);
    return data.links || [];
  }

  /**
   * Extract images from HTML
   */
  async extractImages(config: ScrapingConfig): Promise<string[]> {
    const data = await this.scrapeHTML(config);
    return data.images || [];
  }

  /**
   * Extract tables from HTML
   */
  async extractTables(config: ScrapingConfig): Promise<TableData[]> {
    const data = await this.scrapeHTML(config);
    return data.tables || [];
  }

  /**
   * Scrape by CSS selector
   */
  async scrapeBySelector(config: ScrapingConfig, selector: string): Promise<string[]> {
    if (!Validators.isValidSelector(selector)) {
      throw new Error('Invalid CSS selector');
    }

    const validation = Validators.validateScrapingConfig(config);
    if (!validation.valid) {
      throw new Error(`Invalid scraping config: ${validation.errors.join(', ')}`);
    }

    try {
      const response = await axios.get(config.url, {
        headers: config.headers || {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: config.timeout || 30000,
      });

      const $ = cheerio.load(response.data);
      const results: string[] = [];

      $(selector).each((_, element) => {
        const text = $(element).text().trim();
        if (text) {
          results.push(text);
        }
      });

      return results;
    } catch (error) {
      throw new Error(`Failed to scrape: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

