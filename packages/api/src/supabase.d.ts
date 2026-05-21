import { SupabaseClient } from '@supabase/supabase-js';
import { Transaction, UserProfile, Budget, SavingsGoal, RecurringBill } from '@smartspend/types';
/**
 * Initializes and returns a Supabase client singleton if keys are supplied
 */
export declare function getSupabase(supabaseUrl?: string, supabaseKey?: string): SupabaseClient | null;
/**
 * Robust Database Client Adapter with unified fallback mechanisms
 */
export declare class SmartSpendDbClient {
    private client;
    private isOfflineMode;
    constructor(supabaseUrl?: string, supabaseKey?: string);
    fetchProfile(userId: string): Promise<UserProfile | null>;
    saveProfile(profile: UserProfile): Promise<UserProfile>;
    fetchTransactions(userId: string): Promise<Transaction[]>;
    saveTransactions(userId: string, txns: Transaction[]): Promise<Transaction[]>;
    fetchBudgets(userId: string, monthYear: string): Promise<Budget[]>;
    saveBudget(budget: Budget): Promise<Budget>;
    fetchSavingsGoals(userId: string): Promise<SavingsGoal[]>;
    saveSavingsGoal(goal: SavingsGoal): Promise<SavingsGoal>;
    fetchRecurringBills(userId: string): Promise<RecurringBill[]>;
    saveRecurringBills(userId: string, bills: RecurringBill[]): Promise<RecurringBill[]>;
    private mapProfileFromDb;
    private mapProfileToDb;
    private mapTransactionFromDb;
    private mapTransactionToDb;
    private mapBudgetFromDb;
    private mapGoalFromDb;
    private mapRecurringFromDb;
}
//# sourceMappingURL=supabase.d.ts.map