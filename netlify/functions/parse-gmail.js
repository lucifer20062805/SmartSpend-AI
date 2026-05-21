// Netlify serverless function to parse email receipts (Swiggy, Amazon, Zomato etc.)
import { categorizeMerchant } from '../../packages/core/src/ai.js';

export async function handler(event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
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
    const { emailSubject, emailBody } = JSON.parse(event.body);
    if (!emailSubject || !emailBody) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: emailSubject and emailBody' })
      };
    }

    const text = (emailSubject + ' ' + emailBody).toLowerCase();
    let merchant = 'Unknown Merchant';
    let amount = 0.0;
    
    // Simple mock receipt extractors
    if (text.includes('swiggy')) {
      merchant = 'Swiggy';
      // extract price using simple regex
      const priceMatch = /total\s*(?:rs\.?|inr)?\s*([\d,]+\.?\d*)/i.exec(text);
      amount = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 350.00;
    } else if (text.includes('zomato')) {
      merchant = 'Zomato';
      const priceMatch = /total\s*(?:rs\.?|inr)?\s*([\d,]+\.?\d*)/i.exec(text);
      amount = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 420.00;
    } else if (text.includes('amazon')) {
      merchant = 'Amazon India';
      const priceMatch = /order\s*total\s*(?:rs\.?|inr)?\s*([\d,]+\.?\d*)/i.exec(text);
      amount = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 1299.00;
    } else if (text.includes('netflix')) {
      merchant = 'Netflix';
      amount = 649.00;
    } else if (text.includes('spotify')) {
      merchant = 'Spotify India';
      amount = 119.00;
    } else {
      // General fallback keyword scan
      const priceMatch = /(?:total|amount|paid)\b.*?(?:inr|rs\.?)\s*([\d,]+\.?\d*)/i.exec(text);
      amount = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 150.00;
      
      const merchantMatch = /(?:merchant|at|to)\s*([\w\s]+)/i.exec(text);
      merchant = merchantMatch ? merchantMatch[1].trim() : 'Email Receipt Merchant';
    }

    const classification = categorizeMerchant(merchant, amount);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        transaction: {
          merchant,
          amount,
          category: classification.category,
          confidenceScore: classification.confidenceScore,
          paymentMethod: 'auto_debit',
          timestamp: new Date().toISOString()
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
}
