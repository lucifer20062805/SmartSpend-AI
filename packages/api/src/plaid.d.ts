import { Transaction } from '@smartspend/types';
export interface BankAccount {
    id: string;
    name: string;
    type: 'savings' | 'checking' | 'credit_card' | 'wallet';
    balance: number;
    accountNumber: string;
    institutionName: string;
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
export declare class MockBankProvider implements BankProviderAdapter {
    private accounts;
    connectAccount(institutionId: string): Promise<boolean>;
    getAccounts(): Promise<BankAccount[]>;
    getTransactions(accountId: string, days?: number): Promise<Transaction[]>;
    syncNewTransactions(accountId: string): Promise<Transaction[]>;
    /**
     * Generates extremely realistic fintech transaction datasets
     */
    private generateSimulatedTransactions;
}
//# sourceMappingURL=plaid.d.ts.map