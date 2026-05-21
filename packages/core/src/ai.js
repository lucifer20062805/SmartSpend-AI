// Structured keyword maps to categorize merchants
const CATEGORY_MAPS = {
    food: [
        'swiggy', 'zomato', 'ubereats', 'foodpanda', 'restaurant', 'cafe', 'starbucks',
        'domino', 'pizza', 'kfc', 'mcdonald', 'burger', 'bakery', 'eats', 'dhaba', 'canteen'
    ],
    transport: [
        'uber', 'ola', 'rapido', 'metro', 'irctc', 'petrol', 'fuel', 'hpcl', 'iocl',
        'bpcl', 'shell', 'cabs', 'taxi', 'railways', 'fastag', 'toll', 'auto'
    ],
    subscriptions: [
        'netflix', 'spotify', 'prime', 'youtube', 'icloud', 'zoom', 'github', 'gym',
        'premium', 'disney', 'hotstar', 'apple', 'google storage', 'medium', 'canva', 'cursor'
    ],
    shopping: [
        'amazon', 'flipkart', 'myntra', 'ajio', 'zara', 'hnm', 'shopping', 'mall',
        'decathlon', 'supermarket', 'mart', 'grocery', 'blinkit', 'instamart', 'zepto'
    ],
    rent: [
        'rent', 'housing', 'landlord', 'pg', 'maintenance', 'flat', 'owner', 'nobroker'
    ],
    entertainment: [
        'bookmyshow', 'pvr', 'cinema', 'playstation', 'steam', 'club', 'pub', 'bar',
        'brewery', 'gaming', 'concert', 'theater', 'ticket'
    ],
    education: [
        'coursera', 'udemy', 'school', 'fee', 'tuition', 'books', 'stationery', 'college',
        'course', 'academy', 'edx', 'learning'
    ],
    health: [
        'pharmacy', 'hospital', 'doctor', 'apollo', 'medical', 'clinic', 'dentist',
        '1mg', 'pharmeasy', 'insurance', 'health', 'diagnostics'
    ],
    travel: [
        'makemytrip', 'airbnb', 'flight', 'hotel', 'booking', 'yatra', 'goibibo',
        'easemytrip', 'resort', 'vacation', 'indigo', 'visas'
    ],
    utilities: [
        'electricity', 'water', 'broadband', 'airtel', 'jio', 'bill', 'gas', 'dth',
        'recharge', 'power', 'bescom', 'bsnl'
    ],
    investments: [
        'zerodha', 'groww', 'mutual fund', 'stock', 'crypto', 'gold', 'sip', 'indmoney',
        'wint wealth', 'angelone', 'bonds'
    ],
    income: [
        'salary', 'dividend', 'interest', 'refund', 'employer', 'cashback', 'bonus'
    ],
    miscellaneous: []
};
// Levenshtein distance helper to compute fuzzy string closeness
function getLevenshteinDistance(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++)
        matrix[i] = [i];
    for (let j = 0; j <= a.length; j++)
        matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            }
            else {
                matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, // substitution
                matrix[i][j - 1] + 1, // insertion
                matrix[i - 1][j] + 1 // deletion
                );
            }
        }
    }
    return matrix[b.length][a.length];
}
// Compute string similarity score (0.0 to 1.0)
function getStringSimilarity(a, b) {
    const distance = getLevenshteinDistance(a, b);
    const maxLength = Math.max(a.length, b.length);
    return maxLength === 0 ? 1.0 : 1.0 - distance / maxLength;
}
/**
 * Classifies an expense merchant automatically.
 */
export function categorizeMerchant(merchantName, amount) {
    if (!merchantName) {
        return { category: 'miscellaneous', confidenceScore: 0.1 };
    }
    const query = merchantName.toLowerCase().trim();
    // 1. Direct Keyword Matching (Exact or Substring)
    for (const [category, keywords] of Object.entries(CATEGORY_MAPS)) {
        for (const keyword of keywords) {
            if (query.includes(keyword)) {
                // High confidence direct match
                let score = 0.95;
                // Boost confidence if it starts exactly with keyword
                if (query.startsWith(keyword))
                    score = 0.98;
                return { category: category, confidenceScore: score };
            }
        }
    }
    // 2. Fuzzy Matching against known keywords
    let bestCategory = 'miscellaneous';
    let bestScore = 0.0;
    for (const [category, keywords] of Object.entries(CATEGORY_MAPS)) {
        for (const keyword of keywords) {
            // split merchant name words to fuzzy match single words
            const words = query.split(/[\s\.\-\@]+/);
            for (const word of words) {
                if (word.length >= 4) {
                    const sim = getStringSimilarity(word, keyword);
                    if (sim > bestScore) {
                        bestScore = sim;
                        bestCategory = category;
                    }
                }
            }
        }
    }
    if (bestScore > 0.75) {
        return { category: bestCategory, confidenceScore: bestScore - 0.05 };
    }
    // 3. Fallback Heuristics based on amount ranges
    if (amount && amount > 0) {
        if (amount > 15000) {
            // Large amounts are usually Rent, Travel, or Investments
            return { category: 'rent', confidenceScore: 0.3 };
        }
        if (amount >= 500 && amount <= 1500) {
            // Subscriptions are commonly within this tier
            return { category: 'shopping', confidenceScore: 0.25 };
        }
    }
    return { category: 'miscellaneous', confidenceScore: 0.15 };
}
//# sourceMappingURL=ai.js.map