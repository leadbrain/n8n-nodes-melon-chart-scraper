import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

// Helper functions for parameter extraction
// @ts-ignore
function _getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value);
	}
	return { [paramName]: result };
}

function getJsonParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	try {
		const rawValue = context.getNodeParameter(paramName, itemIndex);
		if (typeof rawValue === 'string' && rawValue.trim() === '') {
			return {};
		}
		return { [paramName]: typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue };
	} catch (error) {
		throw new Error(`Invalid JSON in parameter "${paramName}": ${(error as Error).message}`);
	}
}

function getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	return {
		...defaultInput,
		// Mode (mode)
		mode: context.getNodeParameter('mode', itemIndex),
		// Search Keyword (keyword)
		...getOptionalParam(context, 'keyword', itemIndex),
		// Fetch Song Details (fetchDetails)
		fetchDetails: context.getNodeParameter('fetchDetails', itemIndex),
		// Max Results (maxResults)
		maxResults: context.getNodeParameter('maxResults', itemIndex),
		// Proxy Configuration (proxyConfiguration)
		...getJsonParam(context, 'proxyConfiguration', itemIndex),
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = [
  {
    "displayName": "Mode",
    "name": "mode",
    "description": "Chart type to scrape, or 'search' to find songs by keyword",
    "required": false,
    "default": "top100",
    "type": "options",
    "options": [
      {
        "name": "TOP 100 (Real-time)",
        "value": "top100"
      },
      {
        "name": "HOT 100",
        "value": "hot100"
      },
      {
        "name": "Daily Chart",
        "value": "daily"
      },
      {
        "name": "Weekly Chart",
        "value": "weekly"
      },
      {
        "name": "Monthly Chart",
        "value": "monthly"
      },
      {
        "name": "Search by Keyword",
        "value": "search"
      }
    ]
  },
  {
    "displayName": "Search Keyword",
    "name": "keyword",
    "description": "Search keyword (required when mode is 'search'). Examples: '아이유', 'BTS', 'NewJeans'",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Fetch Song Details",
    "name": "fetchDetails",
    "description": "If true, fetches each song's detail page to get genre, release date, lyrics, and FLAC info. Slower but provides richer data.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Max Results",
    "name": "maxResults",
    "description": "Maximum number of tracks to return (1-500)",
    "required": false,
    "default": 100,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 500
    }
  },
  {
    "displayName": "Proxy Configuration",
    "name": "proxyConfiguration",
    "description": "Apify Proxy settings (optional — Melon doesn't require proxies)",
    "required": false,
    "default": "",
    "type": "json"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];