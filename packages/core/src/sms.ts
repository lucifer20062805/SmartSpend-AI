import { TransactionCategory, PaymentMethod, UpiApp } from '@smartspend/types';

export interface ParsedSms {
  amount: number;
  type: 'debit' | 'credit';
  merchant: string;
  bankSource: string;
  paymentMethod: PaymentMethod;
  upiId?: string;
  upiApp?: UpiApp;
  timestamp: string;
  isRecurring: boolean;
  confidenceScore: number;
}

// Set of patterns representing common Indian bank and UPI SMS alerts
const SMS_PATTERNS = [
  // Pattern 1: Debited HDFC / SBI / ICICI UPI style
  // "Debited: INR 150.00 from HDFC Bank AC *4321 to Swiggy on 21-May-26 Ref 6012493012 - UPI"
  {
    regex: /(?:debited|spent|sent|charged|paid)\b.*?(?:inr|rs\.?|rupiah)\b\s*([\d,]+\.?\d*).*?(?:from|using|a\/c|ac)\b.*?\b([\w\s]+)\b.*?(?:\*|ending\s+|xx)([\d]{3,4})\b.*?(?:to|at|merchant)\b\s*([\w\s\-]+?)\b\s*(?:on|date|ref|\-|$)/i,
    extract: (match: RegExpExecArray) => {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      const bankName = match[2].trim();
      const accountEnd = match[3].trim();
      const merchant = match[4].trim();
      return {
        amount,
        type: 'debit' as const,
        bankSource: `${bankName} *${accountEnd}`,
        merchant: cleanMerchantName(merchant),
        paymentMethod: 'upi' as const
      };
    }
  },
  // Pattern 2: UPI transaction alert with Ref No
  // "Your A/C ending 9988 has been debited by Rs. 2,000.00 on 21/05/2026 at Swiggy. UPI Ref No 6512903120."
  {
    regex: /(?:a\/c|ac|account).*?(?:ending|xx|\*)\s*([\d]{3,4}).*?(?:debited|spent|paid).*?(?:rs\.?|inr)\s*([\d,]+\.?\d*).*?(?:at|to|merchant)\s*([\w\s\-]+?)\b\s*(?:\.|on|ref|$)/i,
    extract: (match: RegExpExecArray) => {
      const accountEnd = match[1].trim();
      const amount = parseFloat(match[2].replace(/,/g, ''));
      const merchant = match[3].trim();
      return {
        amount,
        type: 'debit' as const,
        bankSource: `Bank Account *${accountEnd}`,
        merchant: cleanMerchantName(merchant),
        paymentMethod: 'upi' as const
      };
    }
  },
  // Pattern 3: Credit Card Spend Alert
  // "Alert: Rs.450 spent on SBI Card ending 1234 at Amazon India on 21-05-2026. Available limit: Rs.54,000."
  {
    regex: /(?:rs\.?|inr)\s*([\d,]+\.?\d*)\s*(?:spent|charged|debited)\b.*?(?:on|using)\b\s*([\w\s]+)(?:card|cc).*?(?:ending|xx|\*)\s*([\d]{3,4}).*?(?:at|to|merchant)\s*([\w\s\-]+?)\b\s*(?:on|date|\.|$)/i,
    extract: (match: RegExpExecArray) => {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      const cardProvider = match[2].trim();
      const cardEnd = match[3].trim();
      const merchant = match[4].trim();
      return {
        amount,
        type: 'debit' as const,
        bankSource: `${cardProvider} Credit Card *${cardEnd}`,
        merchant: cleanMerchantName(merchant),
        paymentMethod: 'credit_card' as const
      };
    }
  },
  // Pattern 4: Credited Salary / Bank Transfers
  // "You have received a credit of INR 50,000.00 from EmployerName on A/C *2222 on 21-05-2026."
  {
    regex: /(?:credited|received|deposited|added)\b.*?(?:inr|rs\.?)\s*([\d,]+\.?\d*).*?(?:from|by)\b\s*([\w\s\-]+).*?(?:a\/c|ac|account).*?(?:\*|ending\s+|xx)([\d]{3,4})/i,
    extract: (match: RegExpExecArray) => {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      const sender = match[2].trim();
      const accountEnd = match[3].trim();
      return {
        amount,
        type: 'credit' as const,
        bankSource: `Bank Account *${accountEnd}`,
        merchant: sender || 'Sender',
        paymentMethod: 'net_banking' as const
      };
    }
  },
  // Pattern 5: Simple generic UPI debit
  // "Txn of Rs.250.00 debited from A/C *7654 to VPA merchant@ybl. Ref: 23149021."
  {
    regex: /(?:txn|transaction|payment).*?(?:rs\.?|inr)\s*([\d,]+\.?\d*).*?(?:debited|spent|paid).*?a\/c.*?(?:\*|xx|ending)\s*([\d]{3,4}).*?(?:to vpa|to)\s*([\w\.\@\-]+)/i,
    extract: (match: RegExpExecArray) => {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      const accountEnd = match[2].trim();
      const vpa = match[3].trim();
      return {
        amount,
        type: 'debit' as const,
        bankSource: `UPI Account *${accountEnd}`,
        merchant: vpa,
        paymentMethod: 'upi' as const,
        upiId: vpa
      };
    }
  }
];

// Helper to remove noise words from parsed merchant names
function cleanMerchantName(merchant: string): string {
  const noiseWords = [
    'ref', 'on', 'vpa', 'date', 'avl', 'bal', 'limit', 'spent',
    'bank', 'ending', 'using', 'card', 'from', 'credited', 'debited'
  ];
  let cleaned = merchant.replace(/\s+/g, ' ').trim();
  
  // Cut off if containing common trailing tags
  const idx = cleaned.toLowerCase().search(/\b(vpa|ref|no|on|date|using|ending|limit|bal|avl)\b/);
  if (idx > 0) {
    cleaned = cleaned.substring(0, idx).trim();
  }
  
  // Remove trailing non-alphanumeric punctuation
  cleaned = cleaned.replace(/[\.\,\-\*]+$/, '').trim();
  return cleaned || 'Merchant';
}

// Detect UPI App from merchant handles or SMS text
function detectUpiApp(message: string, upiId?: string): UpiApp {
  const text = message.toLowerCase();
  const handle = upiId ? upiId.toLowerCase() : '';
  
  if (handle.includes('@okaxis') || handle.includes('@okhdfcbank') || handle.includes('@okicici') || handle.includes('@oksbi') || text.includes('gpay') || text.includes('google pay')) {
    return 'gpay';
  }
  if (handle.includes('@ybl') || handle.includes('@axl') || text.includes('phonepe')) {
    return 'phonepe';
  }
  if (handle.includes('@paytm') || text.includes('paytm')) {
    return 'paytm';
  }
  if (handle.includes('@upi') || text.includes('bhim')) {
    return 'bhim';
  }
  return 'other';
}

/**
 * Main parse entrypoint for SMS transaction recognition.
 * Returns ParsedSms if matched, else null.
 */
export function parseSms(messageText: string, timestamp?: string): ParsedSms | null {
  if (!messageText) return null;
  
  for (const pattern of SMS_PATTERNS) {
    const match = pattern.regex.exec(messageText);
    if (match) {
      try {
        const extracted = pattern.extract(match);
        const extractedAny = extracted as any;
        const upiId = 'upiId' in extractedAny ? extractedAny.upiId : undefined;
        const upiApp = extracted.paymentMethod === 'upi' ? detectUpiApp(messageText, upiId) : undefined;
        
        return {
          ...extracted,
          upiId,
          upiApp,
          timestamp: timestamp || new Date().toISOString(),
          isRecurring: false,
          confidenceScore: 0.85 // regex extraction has high baseline confidence
        };
      } catch (e) {
        // pattern extraction error, try next
        continue;
      }
    }
  }
  
  return null;
}
