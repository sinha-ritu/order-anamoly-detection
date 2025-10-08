import { getOrders } from './OrderService';

// Anomaly detection thresholds from environment variables
const ORDER_TOTAL_THRESHOLD = parseFloat(process.env.REACT_APP_ORDER_TOTAL_THRESHOLD || '1000');
const HIGH_RISK_COUNTRY_LIST = (process.env.REACT_APP_HIGH_RISK_COUNTRY_LIST || '').split(',').map(c => c.trim().toUpperCase());
const FAILED_PAYMENT_ATTEMPTS_THRESHOLD = parseInt(process.env.REACT_APP_FAILED_PAYMENT_ATTEMPTS_THRESHOLD || '3');
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;

const detectAnomaliesWithRules = (orders) => {
    const anomalies = [];
    orders.forEach(order => {
        let reason = [];
        let severity = 'Low';

        // Rule 1: Order total threshold
        if (order.grand_total > ORDER_TOTAL_THRESHOLD) {
            reason.push(`Order total (${order.grand_total}) exceeds threshold of ${ORDER_TOTAL_THRESHOLD}.`);
            severity = 'High';
        }

        // Rule 2: High-risk country
        if (HIGH_RISK_COUNTRY_LIST.includes(order.country.toUpperCase())) {
            reason.push(`Shipping to high-risk country: ${order.country}.`);
            if (severity !== 'High') severity = 'Medium';
        }

        // Rule 3: Simulated failed payment attempts (based on status)
        if (order.status === 'pending' || order.status === 'canceled') {
            if (FAILED_PAYMENT_ATTEMPTS_THRESHOLD > 0) {
                reason.push(`Order status '${order.status}' might indicate payment issues.`);
                if (severity === 'Low') severity = 'Medium';
            }
        }

        if (reason.length > 0) {
            anomalies.push({
                id: order.order_number,
                order_id: order.order_number,
                reason: reason.join(' '),
                date: new Date(order.created_at).toLocaleDateString(),
                severity: severity
            });
        }
    });
    return anomalies;
};

const detectAnomaliesWithAI = async (orders) => {
    if (!OPENAI_API_KEY) {
        console.error("OpenAI API key is not configured.");
        return [];
    }

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: "You are an AI anomaly detector for e-commerce orders. You analyze order patterns and flag unusual cases with severity (Low/Medium/High) and human-readable reasons. Return a JSON list of anomalies in the format: [{order_id: string, reason: string, severity: string}]. If no anomalies are found, return an empty array."
                }, {
                    role: "user",
                    content: `The current date is ${new Date().toISOString()}. Here are recent orders:\n${JSON.stringify(orders, null, 2)}
Please return a JSON list of anomalies.`
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("OpenAI API error:", errorData);
            throw new Error(`OpenAI API request failed with status ${response.status}`);
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (!content) {
            return [];
        }

        const jsonString = content.substring(content.indexOf('['), content.lastIndexOf(']') + 1);
        const parsedAnomalies = JSON.parse(jsonString);

        return parsedAnomalies.map(anomaly => ({
            ...anomaly,
            id: anomaly.order_id,
            date: new Date().toLocaleDateString()
        }));

    } catch (error) {
        console.error("Failed to detect anomalies with AI:", error);
        return [];
    }
};

// --- Exported Functions for App.js ---
export const fetchAnomalies = async () => {
    const orders = await getOrders();

    // 1. Get rule-based anomalies
    const ruleBasedAnomalies = detectAnomaliesWithRules(orders);

    // 2. Get AI-based anomalies
    const aiAnomalies = await detectAnomaliesWithAI(orders);

    // 3. Combine and de-duplicate
    const combinedAnomalies = [...ruleBasedAnomalies];
    const ruleBasedOrderIds = new Set(ruleBasedAnomalies.map(a => a.order_id));

    aiAnomalies.forEach(aiAnomaly => {
        if (!ruleBasedOrderIds.has(aiAnomaly.order_id)) {
            combinedAnomalies.push(aiAnomaly);
        }
    });

    return combinedAnomalies;
};
