/**
 * Deterministic, keyword-based intent extraction. This is the fallback
 * (and default) engine - the app must work fully with this alone, no
 * AI API key required.
 *
 * It never talks to the database directly. It only produces a
 * structured intent object matching intentSchema, which the backend
 * then validates and executes.
 */

const CITIES = ["mumbai", "pune", "delhi", "bangalore", "hyderabad", "ahmedabad", "chennai", "kolkata"];
const REGIONS = ["north", "south", "east", "west", "central"];

function extractCity(text) {
  const found = CITIES.find((c) => text.includes(c));
  return found ? found[0].toUpperCase() + found.slice(1) : null;
}

function extractRegion(text) {
  const found = REGIONS.find((r) => text.includes(r));
  return found ? found[0].toUpperCase() + found.slice(1) : null;
}

function extractOrderId(text) {
  const match = text.match(/ORD-\d{4}-\d{6}/i);
  return match ? match[0].toUpperCase() : null;
}

function extractAmount(text) {
  // Matches "₹5000", "5000 rupees", "under 2000", "for 5000"
  const match = text.match(/(?:₹|rs\.?|inr)\s?([\d,]+)/i) || text.match(/\b(\d{3,7})\b/);
  if (!match) return null;
  return Number(match[1].replace(/,/g, ""));
}

function extractLimit(text) {
  const match = text.match(/top\s+(\d+)/i);
  return match ? Number(match[1]) : null;
}

function extractCustomerName(text, original) {
  // "for Amit Singh", "customer Amit Singh", "find customer Amit"
  const match =
    original.match(/(?:for|customer)\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/) || null;
  return match ? match[1].trim() : null;
}

function isThisMonth(text) {
  return /this month|monthly|by month/.test(text);
}

function isToday(text) {
  return /today|today's/.test(text);
}

export function runRulesEngine(message, sessionContext = {}) {
  const text = message.toLowerCase().trim();
  const orderId = extractOrderId(message);
  const city = extractCity(text);
  const region = extractRegion(text);
  const limit = extractLimit(text);

  // --- Continuing a clarification/confirmation flow takes priority ---
  if (sessionContext.pendingAction) {
    return continueClarification(message, sessionContext.pendingAction);
  }

  // --- Update / cancel order ---
  if (orderId && /(cancel|change|update|mark|set)/.test(text)) {
    if (/cancel/.test(text)) {
      return {
        intent: "update_record",
        entity: "orders",
        operation: "update",
        recordId: orderId,
        fields: { orderStatus: "cancelled" },
        responseType: "confirmation",
        confidence: 0.9,
      };
    }
    const statusMatch = text.match(
      /(pending|confirmed|processing|packed|shipped|delivered|returned)/
    );
    if (statusMatch) {
      return {
        intent: "update_record",
        entity: "orders",
        operation: "update",
        recordId: orderId,
        fields: { orderStatus: statusMatch[1] },
        responseType: "confirmation",
        confidence: 0.9,
      };
    }
    return {
      intent: "clarification",
      entity: "orders",
      recordId: orderId,
      clarificationQuestion: `What should order ${orderId} be changed to?`,
      missingFields: ["orderStatus"],
      responseType: "clarification",
      confidence: 0.6,
    };
  }

  // --- Create order ---
  if (/create|new|add/.test(text) && /order/.test(text)) {
    const customerName = extractCustomerName(text, message);
    const amount = extractAmount(text);
    const missing = [];
    if (!customerName) missing.push("customerName");
    if (missing.length > 0) {
      return {
        intent: "clarification",
        entity: "orders",
        clarificationQuestion: "Which customer should I create the order for?",
        missingFields: missing,
        responseType: "clarification",
        confidence: 0.55,
      };
    }
    return {
      intent: "create_record",
      entity: "orders",
      operation: "create",
      fields: { customerName, amount },
      responseType: "confirmation",
      confidence: 0.75,
    };
  }

  // --- Create customer ---
  if (/create|new|add/.test(text) && /customer/.test(text)) {
    const customerName = extractCustomerName(text, message);
    if (!customerName) {
      return {
        intent: "clarification",
        entity: "customers",
        clarificationQuestion: "What is the customer's name?",
        missingFields: ["customerName"],
        responseType: "clarification",
        confidence: 0.5,
      };
    }
    return {
      intent: "create_record",
      entity: "customers",
      operation: "create",
      fields: { customerName },
      responseType: "confirmation",
      confidence: 0.7,
    };
  }

  // --- Low stock ---
  if (/low.*stock|reorder|running low|stock.*low/.test(text)) {
    return {
      intent: "query_data",
      entity: "products",
      operation: "find",
      filters: { lowStock: true },
      responseType: "table",
      confidence: 0.85,
    };
  }

  // --- Failed payments ---
  if (/failed payment/.test(text)) {
    return {
      intent: "query_data",
      entity: "payments",
      operation: "find",
      filters: { status: "failed" },
      responseType: "table",
      confidence: 0.85,
    };
  }

  // --- Analytics: revenue by city/region ---
  if (/revenue/.test(text) && /city/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "revenueByCity",
      responseType: "bar_chart",
      confidence: 0.9,
    };
  }
  if (/revenue/.test(text) && /region/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "revenueByRegion",
      responseType: "bar_chart",
      confidence: 0.9,
    };
  }
  if (/revenue/.test(text) && isThisMonth(text) && !city) {
    return {
      intent: "analytics",
      analyticsMetric: "revenueByMonth",
      responseType: "line_chart",
      confidence: 0.85,
    };
  }
  if (/revenue/.test(text) && city) {
    return {
      intent: "analytics",
      analyticsMetric: "revenueByCity",
      filters: { city },
      responseType: isThisMonth(text) ? "card" : "bar_chart",
      confidence: 0.85,
    };
  }
  if (/(monthly revenue|revenue.*month|revenue trend)/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "revenueByMonth",
      responseType: "line_chart",
      confidence: 0.85,
    };
  }
  if (/total revenue/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "totalRevenue",
      responseType: "card",
      confidence: 0.85,
    };
  }

  // --- Top products / customers ---
  if (/top.*product/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "topProducts",
      limit: limit || 5,
      responseType: "table",
      confidence: 0.85,
    };
  }
  if (/top.*customer/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "topCustomers",
      limit: limit || 5,
      responseType: "table",
      confidence: 0.85,
    };
  }
  if (/average order value|aov/.test(text)) {
    return {
      intent: "analytics",
      analyticsMetric: "averageOrderValue",
      responseType: "card",
      confidence: 0.85,
    };
  }

  // --- Orders count today (card) ---
  if (/how many orders/.test(text) && (isToday(text) || isThisMonth(text))) {
    return {
      intent: "analytics",
      analyticsMetric: "orderCount",
      filters: { period: isToday(text) ? "today" : "this_month" },
      responseType: "card",
      confidence: 0.85,
    };
  }

  // --- Query orders ---
  if (/order/.test(text) && /(show|list|find|get|display)/.test(text)) {
    const filters = {};
    if (city) filters.city = city;
    if (/cancel/.test(text)) filters.orderStatus = "cancelled";
    if (isToday(text)) filters.period = "today";
    return {
      intent: "query_data",
      entity: "orders",
      operation: "find",
      filters,
      responseType: "table",
      confidence: 0.8,
    };
  }

  // --- Find customer by name ---
  if (/customer/.test(text) && /(find|show|get)/.test(text)) {
    const customerName = extractCustomerName(text, message);
    return {
      intent: "query_data",
      entity: "customers",
      operation: "find",
      filters: customerName ? { name: customerName } : {},
      responseType: "table",
      confidence: 0.75,
    };
  }

  // --- Products under price ---
  if (/product/.test(text) && /(under|below|less than)/.test(text)) {
    const amount = extractAmount(text);
    return {
      intent: "query_data",
      entity: "products",
      operation: "find",
      filters: amount ? { maxPrice: amount } : {},
      responseType: "table",
      confidence: 0.8,
    };
  }

  // --- Generic product query ---
  if (/product/.test(text) && /(show|list|find|get|display)/.test(text)) {
    return {
      intent: "query_data",
      entity: "products",
      operation: "find",
      filters: {},
      responseType: "table",
      confidence: 0.7,
    };
  }

  // --- Help ---
  if (/help|what can you do|examples/.test(text)) {
    return { intent: "help", responseType: "text", confidence: 1 };
  }

  return {
    intent: "unknown",
    responseType: "error",
    confidence: 0.3,
  };
}

function continueClarification(message, pendingAction) {
  const { entity, collected = {}, missingFields = [] } = pendingAction;
  const nextField = missingFields[0];
  const updatedCollected = { ...collected };

  if (nextField) updatedCollected[nextField] = message.trim();

  const remaining = missingFields.slice(1);

  if (remaining.length > 0) {
    return {
      intent: "clarification",
      entity,
      fields: updatedCollected,
      clarificationQuestion: questionFor(remaining[0]),
      missingFields: remaining,
      responseType: "clarification",
      confidence: 0.6,
    };
  }

  return {
    intent: entity === "orders" ? "create_record" : "create_record",
    entity,
    operation: "create",
    fields: updatedCollected,
    responseType: "confirmation",
    confidence: 0.8,
  };
}

function questionFor(field) {
  const questions = {
    customerName: "Which customer should I create the order for?",
    productName: "Which product should be added?",
    quantity: "How many units?",
    amount: "What is the order amount?",
  };
  return questions[field] || `Please provide ${field}.`;
}
