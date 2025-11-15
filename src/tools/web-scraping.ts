import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { StaticScraper } from '../scrapers/static-scraper.js';
import { DynamicScraper } from '../scrapers/dynamic-scraper.js';
import { Formatters } from '../utils/formatters.js';
import type { ScrapingConfig } from '../types/index.js';

export const webScrapingTools: Tool[] = [
  {
    name: 'scrape_html',
    description: 'Scrape HTML content from a URL',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
        timeout: {
          type: 'number',
          description: 'Request timeout in milliseconds',
          default: 30000,
        },
        headers: {
          type: 'object',
          description: 'Custom HTTP headers',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'extract_text',
    description: 'Extract text content from a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'extract_links',
    description: 'Extract all links from a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'extract_images',
    description: 'Extract all image URLs from a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'extract_tables',
    description: 'Extract table data from a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'scrape_by_selector',
    description: 'Scrape content using CSS selector',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        selector: {
          type: 'string',
          description: 'CSS selector',
        },
        useBrowser: {
          type: 'boolean',
          description: 'Use browser for dynamic content',
          default: false,
        },
      },
      required: ['url', 'selector'],
    },
  },
  {
    name: 'scrape_dynamic_content',
    description: 'Scrape JavaScript-rendered content using browser',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        waitForSelector: {
          type: 'string',
          description: 'CSS selector to wait for',
        },
        waitForTimeout: {
          type: 'number',
          description: 'Timeout in milliseconds',
        },
        timeout: {
          type: 'number',
          description: 'Page load timeout',
          default: 30000,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'scrape_with_interaction',
    description: 'Scrape content after user interactions (click, scroll, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        interactions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: {
                type: 'string',
                enum: ['click', 'scroll', 'wait'],
              },
              selector: {
                type: 'string',
                description: 'CSS selector for click action',
              },
              timeout: {
                type: 'number',
                description: 'Timeout in milliseconds',
              },
            },
          },
          description: 'List of interactions to perform',
        },
      },
      required: ['url', 'interactions'],
    },
  },
  {
    name: 'screenshot_page',
    description: 'Take a screenshot of a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to screenshot',
        },
        fullPage: {
          type: 'boolean',
          description: 'Capture full page',
          default: false,
        },
        waitForSelector: {
          type: 'string',
          description: 'CSS selector to wait for before screenshot',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'wait_for_element',
    description: 'Wait for an element to appear and extract its content',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        selector: {
          type: 'string',
          description: 'CSS selector to wait for',
        },
        timeout: {
          type: 'number',
          description: 'Timeout in milliseconds',
          default: 10000,
        },
      },
      required: ['url', 'selector'],
    },
  },
  {
    name: 'extract_after_click',
    description: 'Click an element and extract content from another element',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to scrape',
        },
        clickSelector: {
          type: 'string',
          description: 'CSS selector of element to click',
        },
        extractSelector: {
          type: 'string',
          description: 'CSS selector of element to extract',
        },
      },
      required: ['url', 'clickSelector', 'extractSelector'],
    },
  },
];

export async function handleWebScrapingTool(name: string, args: unknown): Promise<unknown> {
  const staticScraper = new StaticScraper();
  const dynamicScraper = new DynamicScraper();
  const params = args as Record<string, unknown>;

  const config: ScrapingConfig = {
    url: params.url as string,
    timeout: params.timeout as number,
    headers: params.headers as Record<string, string>,
    useBrowser: params.useBrowser as boolean,
    waitForSelector: params.waitForSelector as string,
    waitForTimeout: params.waitForTimeout as number,
  };

  try {
    switch (name) {
      case 'scrape_html': {
        if (config.useBrowser) {
          const data = await dynamicScraper.scrapeDynamicContent(config);
          return Formatters.formatScrapedData(data);
        } else {
          const data = await staticScraper.scrapeHTML(config);
          return Formatters.formatScrapedData(data);
        }
      }

      case 'extract_text': {
        if (config.useBrowser) {
          const data = await dynamicScraper.scrapeDynamicContent(config);
          return data.text;
        } else {
          return await staticScraper.extractText(config);
        }
      }

      case 'extract_links': {
        if (config.useBrowser) {
          const data = await dynamicScraper.scrapeDynamicContent(config);
          return data.links;
        } else {
          return await staticScraper.extractLinks(config);
        }
      }

      case 'extract_images': {
        if (config.useBrowser) {
          const data = await dynamicScraper.scrapeDynamicContent(config);
          return data.images;
        } else {
          return await staticScraper.extractImages(config);
        }
      }

      case 'extract_tables': {
        if (config.useBrowser) {
          const data = await dynamicScraper.scrapeDynamicContent(config);
          return data.tables;
        } else {
          return await staticScraper.extractTables(config);
        }
      }

      case 'scrape_by_selector': {
        const selector = params.selector as string;
        if (config.useBrowser) {
          // For browser, we'd need to use page.evaluate
          await dynamicScraper.scrapeDynamicContent(config);
          // Simplified - would extract by selector in real implementation
          return { message: 'Selector extraction with browser requires page.evaluate', selector };
        } else {
          return await staticScraper.scrapeBySelector(config, selector);
        }
      }

      case 'scrape_dynamic_content': {
        const data = await dynamicScraper.scrapeDynamicContent(config);
        return Formatters.formatScrapedData(data);
      }

      case 'scrape_with_interaction': {
        const interactions = params.interactions as Array<{
          type: 'click' | 'scroll' | 'wait';
          selector?: string;
          timeout?: number;
        }>;
        const data = await dynamicScraper.scrapeWithInteraction(config, interactions);
        return Formatters.formatScrapedData(data);
      }

      case 'screenshot_page': {
        const screenshot = await dynamicScraper.screenshotPage(config, {
          fullPage: params.fullPage as boolean,
        });
        return {
          screenshot: screenshot.toString('base64'),
          format: 'png',
          message: 'Screenshot taken successfully',
        };
      }

      case 'wait_for_element': {
        const selector = params.selector as string;
        const content = await dynamicScraper.waitForElement(config, selector);
        return { selector, content };
      }

      case 'extract_after_click': {
        const clickSelector = params.clickSelector as string;
        const extractSelector = params.extractSelector as string;
        const content = await dynamicScraper.extractAfterClick(config, clickSelector, extractSelector);
        return { content };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } finally {
    // Clean up browser if needed
    if (config.useBrowser || name.includes('dynamic') || name.includes('screenshot') || name.includes('wait') || name.includes('click')) {
      // Browser cleanup handled by individual methods
    }
  }
}
