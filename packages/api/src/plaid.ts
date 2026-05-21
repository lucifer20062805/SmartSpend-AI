import { Transaction, TransactionCategory, PaymentMethod, UpiApp } from '@smartspend/types';
import { categorizeMerchant } from '@smartspend/core';

export interface BankAccount {
  id: string;
  name: string; // e.g. "HDFC Salary Savings"
  type: 'savings' | 'checking' | 'credit_card' | 'wallet';
  balance: number;
  accountNumber: string; // e.g. "...4321"
  institutionName: string; // e.g. "HDFC Bank"
}

export interface BankProviderAdapter {
  connectAccount(institutionId: string): Promise<boolean>;
  getAccounts(): Promise<BankAccount[]>;
  getTransactions(accountId: string, days?: number): Promise<Transaction[]>;
  syncNewTransactions(accountId: string): Promise<Transaction[]>;
}

/**
 * High-fidelity Sandbox Bank Provider for Plaid/UPI simulation
 */
export class MockBankProvider implements BankProviderAdapter {
  private accounts: BankAccount[] = [
    {
      id: 'acc-hdfc-savings',
      name: 'HDFC Priority Savings',
      type: 'savings',
      balance: 75200.50,
      accountNumber: '4321',
      institutionName: 'HDFC Bank'
    },
    {
      id: 'acc-icici-cc',
      name: 'ICICI Amazon Pay Card',
      type: 'credit_card',
      balance: -12450.00, // credit outstanding
      accountNumber: '8877',
      institutionName: 'ICICI Bank'
    },
    {
      id: 'acc-sbi-savings',
      name: 'SBI Secondary Account',
      type: 'savings',
      balance: 15400.00,
      accountNumber: '9988',
      institutionName: 'State Bank of India'
    },
    {
      id: 'acc-paytm-wallet',
      name: 'Paytm Wallet & UPI',
      type: 'wallet',
      balance: 3200.00,
      accountNumber: '7654',
      institutionName: 'Paytm Payments Bank'
    }
  ];

  async connectAccount(institutionId: string): Promise<boolean> {
    // Simulate API network latency
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  }

  async getAccounts(): Promise<BankAccount[]> {
    return this.accounts;
  }

  async getTransactions(accountId: string, days: number = 30): Promise<Transaction[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.generateSimulatedTransactions(accountId, days);
  }

  async syncNewTransactions(accountId: string): Promise<Transaction[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    // simulate receiving a couple of new transactions
    return this.generateSimulatedTransactions(accountId, 1);
  }

  /**
   * Generates extremely realistic fintech transaction datasets
   */
  private generateSimulatedTransactions(accountId: string, days: number): Transaction[] {
    const txns: Transaction[] = [];
    const now = new Date();
    const account = this.accounts.find(a => a.id === accountId);
    if (!account) return [];
    
    // Seed templates for realistic transactions
    const feedTemplates = [
      { merchant: 'Swiggy', amountRange: [250, 850], category: 'food' as const, method: 'upi' as const, weight: 8 },
      { merchant: 'Zomato', amountRange: [300, 1200], category: 'food' as const, method: 'upi' as const, weight: 6 },
      { merchant: 'Uber India', amountRange: [150, 450], category: 'transport' as const, method: 'upi' as const, weight: 7 },
      { merchant: 'Ola Cabs', amountRange: [200, 600], category: 'transport' as const, method: 'upi' as const, weight: 4 },
      { merchant: 'Netflix', amount: 649, category: 'subscriptions' as const, method: 'auto_debit' as const, recurring: true, weight: 1 },
      { merchant: 'Spotify India', amount: 119, category: 'subscriptions' as const, method: 'auto_debit' as const, recurring: true, weight: 1 },
      { merchant: 'Amazon India', amountRange: [400, 5000], category: 'shopping' as const, method: 'credit_card' as const, weight: 6 },
      { merchant: 'Flipkart', amountRange: [800, 4000], category: 'shopping' as const, method: 'credit_card' as const, weight: 3 },
      { merchant: 'Blinkit Grocery', amountRange: [300, 1500], category: 'shopping' as const, method: 'upi' as const, weight: 5 },
      { merchant: 'BookMyShow cinema', amountRange: [400, 900], category: 'entertainment' as const, method: 'credit_card' as const, weight: 3 },
      { merchant: 'Airtel Fiber Broadband', amount: 943, category: 'utilities' as const, method: 'auto_debit' as const, recurring: true, weight: 1 },
      { merchant: 'Zerodha SIP Transfer', amount: 5000, category: 'investments' as const, method: 'auto_debit' as const, recurring: true, weight: 1 },
      { merchant: 'Apollo Pharmacy', amountRange: [150, 800], category: 'health' as const, method: 'upi' as const, weight: 3 },
      { merchant: 'Starbucks Coffee', amountRange: [300, 650], category: 'food' as const, method: 'upi' as const, weight: 4 }
    ];

    const upiApps: UpiApp[] = ['gpay', 'phonepe', 'paytm', 'bhim'];

    for (let d = 0; d < days; d++) {
      const date = new Date();
      date.setDate(now.getDate() - d);
      
      // Salary deposit on the 1st of the month
      if (date.getDate() === 1 && account.id === 'acc-hdfc-savings') {
        txns.push({
          id: `txn-sal-${date.getFullYear()}-${date.getMonth()}`,
          userId: 'sandbox-user',
          amount: 85000,
          type: 'credit',
          category: 'income',
          merchant: 'Google AI Corp Salary',
          bankSource: `${account.institutionName} *${account.accountNumber}`,
          paymentMethod: 'net_banking',
          timestamp: new Date(date.setHours(9, 0, 0, 0)).toISOString(),
          isRecurring: true,
          confidenceScore: 1.0,
          tags: ['salary', 'income'],
          syncStatus: 'synced'
        });
      }

      // Generate random expenses based on weights
      const numExpenses = Math.floor(Math.random() * 3); // 0, 1, or 2 expenses per day
      for (let i = 0; i < numExpenses; i++) {
        // Select a template based on weights
        const totalWeight = feedTemplates.reduce((sum, t) => sum + t.weight, 0);
        let random = Math.random() * totalWeight;
        let template = feedTemplates[0];
        
        for (const t of feedTemplates) {
          random -= t.weight;
          if (random <= 0) {
            template = t;
            break;
          }
        }

        // Calculate amount
        const amount = template.amount 
          ? template.amount 
          : Math.floor(Math.random() * (template.amountRange![1] - template.amountRange![0] + 1)) + template.amountRange![0];
        
        // Pick active payment method matching card/UPI
        let paymentMethod: PaymentMethod = template.method;
        if (account.type === 'credit_card') paymentMethod = 'credit_card';
        if (account.type === 'wallet') paymentMethod = 'upi';

        const hasUpi = paymentMethod === 'upi';
        const upiApp = hasUpi ? upiApps[Math.floor(Math.random() * upiApps.length)] : undefined;
        const upiId = hasUpi ? `${template.merchant.toLowerCase().replace(/\s+/g, '')}@ok${upiApp}` : undefined;

        // Dynamic categories categorization by AI
        const classification = categorizeMerchant(template.merchant, amount);

        // Generate transaction time
        const hour = 10 + Math.floor(Math.random() * 12); // between 10 AM and 10 PM
        const min = Math.floor(Math.random() * 60);
        const txnDate = new Date(date);
        txnDate.setHours(hour, min, 0, 0);

        txns.push({
          id: `txn-sim-${d}-${i}-${account.id}`,
          userId: 'sandbox-user',
          amount,
          type: 'debit',
          category: classification.category,
          merchant: template.merchant,
          bankSource: `${account.institutionName} *${account.accountNumber}`,
          paymentMethod,
          upiApp,
          upiId,
          timestamp: txnDate.toISOString(),
          isRecurring: template.recurring || false,
          confidenceScore: classification.confidenceScore,
          tags: template.recurring ? ['recurring', 'subscription'] : [],
          syncStatus: 'synced'
        });
      }
    }

    return txns.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
}
