import { PaymentMethod, UpiApp } from '@smartspend/types';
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
/**
 * Main parse entrypoint for SMS transaction recognition.
 * Returns ParsedSms if matched, else null.
 */
export declare function parseSms(messageText: string, timestamp?: string): ParsedSms | null;
//# sourceMappingURL=sms.d.ts.map