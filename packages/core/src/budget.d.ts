export interface BudgetSplit {
    monthlyIncome: number;
    savingsReserved: number;
    recurringBillsReserved: number;
    usableBalance: number;
    dailyAllowance: number;
    savingsRate: number;
}
export interface FinancialHealth {
    score: number;
    grade: 'Excellent' | 'Good' | 'Fair' | 'Critical';
    metrics: {
        savingsRate: number;
        billsRatio: number;
        discretionaryRatio: number;
    };
    recommendations: string[];
}
/**
 * Calculates a user's savings-first budget breakdown.
 */
export declare function calculateSavingsFirstBudget(income: number, savingsTarget: number, recurringBillsTotal: number, currentSpent: number, salaryDate?: number): BudgetSplit;
/**
 * Computes a customized financial health score based on user balances, savings targets, and actual spending.
 */
export declare function computeFinancialHealthScore(income: number, savingsTarget: number, recurringBillsTotal: number, discretionarySpent: number): FinancialHealth;
//# sourceMappingURL=budget.d.ts.map