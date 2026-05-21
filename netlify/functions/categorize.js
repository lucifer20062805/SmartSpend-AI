// Netlify serverless function to categorize a merchant
import { categorizeMerchant } from '../../packages/core/src/ai.js';

export async function handler(event, context) {
  // Support CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    const { merchant, amount } = JSON.parse(event.body);
    if (!merchant) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required field: merchant' })
      };
    }

    const result = categorizeMerchant(merchant, amount);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify(result)
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
}
