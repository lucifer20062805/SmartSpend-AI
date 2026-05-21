// Netlify serverless function to simulate bill/receipt OCR scanning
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
    const { image } = JSON.parse(event.body);
    if (!image) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required field: image (base64 or URL)' })
      };
    }

    // High fidelity simulation latency
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulated OCR matches representing common receipts
    const simulatedReceipts = [
      { merchant: 'Starbucks Coffee', amount: 480.00 },
      { merchant: 'Decathlon Sports', amount: 3499.00 },
      { merchant: 'Domino\'s Pizza', amount: 890.00 },
      { merchant: 'Apollo Pharmacy', amount: 350.00 },
      { merchant: 'Zara India', amount: 4999.00 }
    ];

    const pick = simulatedReceipts[Math.floor(Math.random() * simulatedReceipts.length)];
    const classification = categorizeMerchant(pick.merchant, pick.amount);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        merchant: pick.merchant,
        amount: pick.amount,
        category: classification.category,
        confidenceScore: classification.confidenceScore + 0.05,
        paymentMethod: 'debit_card',
        timestamp: new Date().toISOString(),
        itemsParsed: [
          { name: 'Item A', price: pick.amount - 100 },
          { name: 'Service Tax & Charge', price: 100 }
        ]
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
}
