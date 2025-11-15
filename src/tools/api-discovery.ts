import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { APIScraper } from '../scrapers/api-scraper.js';
import { Formatters } from '../utils/formatters.js';

export const apiDiscoveryTools: Tool[] = [
  {
    name: 'discover_api_endpoints',
    description: 'Discover API endpoints by monitoring network requests on a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to analyze',
        },
        timeout: {
          type: 'number',
          description: 'Analysis timeout in milliseconds',
          default: 30000,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'analyze_network_requests',
    description: 'Analyze all network requests made by a web page',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to analyze',
        },
        timeout: {
          type: 'number',
          description: 'Analysis timeout in milliseconds',
          default: 30000,
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'extract_api_schema',
    description: 'Extract API schema from discovered endpoints',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to analyze',
        },
        endpoint: {
          type: 'string',
          description: 'Specific endpoint to extract schema from',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'test_api_endpoint',
    description: 'Test an API endpoint with HTTP request',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'API endpoint URL to test',
        },
        method: {
          type: 'string',
          enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
          description: 'HTTP method',
          default: 'GET',
        },
        headers: {
          type: 'object',
          description: 'HTTP headers',
        },
        body: {
          type: 'object',
          description: 'Request body',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'parse_json',
    description: 'Parse JSON data',
    inputSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON string to parse',
        },
      },
      required: ['data'],
    },
  },
  {
    name: 'parse_xml',
    description: 'Parse XML data',
    inputSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'XML string to parse',
        },
      },
      required: ['data'],
    },
  },
  {
    name: 'parse_csv',
    description: 'Parse CSV data',
    inputSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'CSV string to parse',
        },
        delimiter: {
          type: 'string',
          description: 'CSV delimiter',
          default: ',',
        },
      },
      required: ['data'],
    },
  },
  {
    name: 'format_scraped_data',
    description: 'Format scraped data into different output formats',
    inputSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'object',
          description: 'Scraped data object',
        },
        format: {
          type: 'string',
          enum: ['json', 'markdown', 'csv'],
          description: 'Output format',
          default: 'markdown',
        },
      },
      required: ['data'],
    },
  },
];

export async function handleAPIDiscoveryTool(name: string, args: unknown): Promise<unknown> {
  const apiScraper = new APIScraper();
  const params = args as Record<string, unknown>;

  try {
    switch (name) {
      case 'discover_api_endpoints': {
        const url = params.url as string;
        const timeout = params.timeout as number;
        const result = await apiScraper.discoverAPIEndpoints(url, { timeout });
        return Formatters.formatAPIDiscoveryResults(result);
      }

      case 'analyze_network_requests': {
        const url = params.url as string;
        const timeout = params.timeout as number;
        const requests = await apiScraper.analyzeNetworkRequests(url, { timeout });
        return {
          total: requests.length,
          requests: requests.map((r) => ({
            url: r.url,
            method: r.method,
            status: r.status,
            type: r.type,
            responseTime: r.responseTime,
          })),
        };
      }

      case 'extract_api_schema': {
        const url = params.url as string;
        const endpoint = params.endpoint as string | undefined;
        const schema = await apiScraper.extractAPISchema(url, endpoint);
        return schema;
      }

      case 'test_api_endpoint': {
        const url = params.url as string;
        const method = params.method as string;
        const headers = params.headers as Record<string, string>;
        const body = params.body as unknown;
        const result = await apiScraper.testAPIEndpoint(url, { method, headers, body });
        return result;
      }

      case 'parse_json': {
        const data = params.data as string;
        try {
          return JSON.parse(data);
        } catch (error) {
          throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
        }
      }

      case 'parse_xml': {
        const xml2js = await import('xml2js');
        const data = params.data as string;
        try {
          const parser = new xml2js.Parser();
          const result = await parser.parseStringPromise(data);
          return result;
        } catch (error) {
          throw new Error(`Invalid XML: ${error instanceof Error ? error.message : String(error)}`);
        }
      }

      case 'parse_csv': {
        const data = params.data as string;
        const delimiter = (params.delimiter as string) || ',';
        const lines = data.split('\n');
        const headers = lines[0].split(delimiter);
        const rows = lines.slice(1).map((line) => {
          const values = line.split(delimiter);
          const obj: Record<string, string> = {};
          headers.forEach((header, index) => {
            obj[header.trim()] = values[index]?.trim() || '';
          });
          return obj;
        });
        return rows;
      }

      case 'format_scraped_data': {
        const data = params.data as Record<string, unknown>;
        const format = (params.format as string) || 'markdown';
        
        if (format === 'json') {
          return Formatters.formatJSON(data);
        } else if (format === 'markdown') {
          // Use formatter if it's ScrapedData
          if (data.url && data.scrapedAt) {
            return Formatters.formatScrapedData(data as any);
          }
          return Formatters.formatJSON(data);
        } else if (format === 'csv') {
          // Convert to CSV format
          return 'CSV format not yet implemented';
        }
        return data;
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } finally {
    await apiScraper.close();
  }
}
