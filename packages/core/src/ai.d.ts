import { TransactionCategory } from '@smartspend/types';
export interface CategorizationResult {
    category: TransactionCategory;
    confidenceScore: number;
}
/**
 * Classifies an expense merchant automatically.
 */
export declare function categorizeMerchant(merchantName: string, amount?: number): CategorizationResult;
//# sourceMappingURL=ai.d.ts.map