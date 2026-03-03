import { env } from '../../../config/env.js';

const VALID_INTENTS = new Set(['ADD_TO_CART', 'REMOVE_FROM_CART', 'UPDATE_QTY', 'REPLACE_ITEM', 'CHECKOUT', 'ASK_CLARIFY']);

function extractJson(rawContent) {
  let jsonStr = (rawContent || '').trim();
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  return JSON.parse(jsonStr);
}

function validate(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  if (!VALID_INTENTS.has(parsed.intent)) return null;
  if (!Array.isArray(parsed.items)) return null;
  return parsed;
}

export async function parseWithLlmFallback(command, cart) {
  if (!env.geminiApiKey) return null;

  const cartContext =
    cart && cart.length > 0
      ? `Current cart: ${cart.map((item) => `${item.title} (₹${item.price}) x${item.qty}`).join(', ')}`
      : 'Cart is empty.';

  const prompt = `You are an eCommerce AI assistant who decides intent from user command. Parse user commands into structured JSON.\n\n${cartContext}\n\nYou MUST respond with ONLY valid JSON in this exact format:\n{\n  "intent": "ADD_TO_CART | REMOVE_FROM_CART | UPDATE_QTY | REPLACE_ITEM | CHECKOUT | ASK_CLARIFY",\n  "items": [\n    {\n      "query": "search term for the product",\n      "qty": 1,\n      "maxPrice": null,\n      "category": null\n    }\n  ],\n  "customer": {\n    "name": null,\n    "email": null,\n    "address": null\n  }\n}\n\nRules:\n- first understand the user's command and intent before extracting details.\n- For ADD_TO_CART: extract product search query, quantity, price constraints, and category if mentioned\n- For REMOVE_FROM_CART: identify which product to remove by search query\n- For UPDATE_QTY: identify product and new quantity\n- For REPLACE_ITEM: items[0] is the item to replace, items[1] is the replacement\n- For CHECKOUT: if user provides name/email/address, include in customer object\n- For ASK_CLARIFY: when the command is ambiguous\n- Maximum 3 items per command\n- Extract price constraints like "under 800" as maxPrice: 800\n- If user says checkout variants including typos, classify intent as CHECKOUT\n- ONLY return JSON, no other text\n\nUser command: ${command}`;

  if (env.aiDebug && env.nodeEnv !== 'production') {
    console.log('[AI DEBUG] Prompt sent to Gemini:', {
      model: env.geminiModel,
      userCommand: command,
      fullPrompt: prompt
    });
  }

  try {
    const aiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          generationConfig: {
            responseMimeType: 'application/json'
          },
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        })
      }
    );

    if (!aiResponse.ok) return null;

    const aiData = await aiResponse.json();
    const raw = aiData?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') ?? '';
    const parsed = extractJson(raw);
    return validate(parsed);
  } catch {
    return null;
  }
}
