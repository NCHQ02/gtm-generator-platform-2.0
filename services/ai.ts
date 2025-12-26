
import { GoogleGenAI } from "@google/genai";
import { TrackingRow } from "../lib/types";
import { useAppStore } from "../lib/store";

// Helper to get client and config
const getAiContext = () => {
  const { apiKey, aiConfig } = useAppStore.getState().project;
  if (!apiKey) {
    throw new Error("Missing Gemini API Key. Please configure it in the AI Hub.");
  }
  return {
    ai: new GoogleGenAI({ apiKey }),
    config: aiConfig
  };
};

/**
 * Validates the API Key by making a minimal request.
 */
export async function validateApiKey(apiKey: string): Promise<boolean> {
  if (!apiKey) return false;
  
  try {
    const ai = new GoogleGenAI({ apiKey });
    await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "ping",
    });
    return true;
  } catch (error) {
    console.error("API Validation Error:", error);
    throw error; 
  }
}

/**
 * 1. Intelligent Mapping
 */
export async function mapColumnsWithAI(
  userHeaders: string[],
  requiredKeys: string[]
): Promise<Record<string, string>> {
  if (!userHeaders.length) return {};

  const { ai, config } = getAiContext();

  if (!config.capabilities.mapping) {
      console.warn("AI Mapping capability is disabled.");
      return {};
  }

  const prompt = `
    You are a data mapping expert for Google Tag Manager.
    Task: Map the "User Headers" from an Excel file to the "Required System Keys".
    User Headers: ${JSON.stringify(userHeaders)}
    Required System Keys: ${JSON.stringify(requiredKeys)}
    Rules:
    1. Analyze the semantic meaning of the User Headers.
    2. Return a JSON object where keys are the "Required System Keys" and values are the best matching "User Header".
    3. Strict JSON output.
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const text = response.text || "{}";
    useAppStore.getState().incrementAiUsage('mapping');
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Mapping Error:", error);
    return {};
  }
}

/**
 * 2. Custom JS Variable Generator
 */
export async function generateCustomJsVariable(description: string): Promise<string> {
  const { ai, config } = getAiContext();

  if (!config.capabilities.code) {
      throw new Error("AI Code Generation is disabled in settings.");
  }

  const prompt = `
    Write a Google Tag Manager "Custom JavaScript" variable.
    Requirement: ${description}
    Strict Rules:
    1. Must be an anonymous function: function() { ... }
    2. Must return a value.
    3. Must wrap logic in a try-catch block.
    4. Do not use ES6 arrow functions. Use standard ES5 syntax.
    5. Return ONLY the code string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
    });

    let code = response.text || "";
    code = code.replace(/^```javascript/, "").replace(/^```/, "").replace(/```$/, "").trim();
    
    useAppStore.getState().incrementAiUsage('code');
    return code;
  } catch (error) {
    console.error("AI Code Gen Error:", error);
    throw error;
  }
}

/**
 * 3. Audit Tracking Plan
 */
export async function auditTrackingPlan(rows: TrackingRow[]): Promise<string[]> {
  const { ai, config } = getAiContext();

  if (!config.capabilities.audit) {
    throw new Error("AI Audit is disabled in settings.");
  }

  const sample = rows.slice(0, 50).map(r => ({
    eventName: r["Event Name GA4"],
    trigger: r["Trigger Name in Google Tag Manager"],
    tag: r["Tag Name in Google Tag Manager"],
    customEvent: r["event"]
  }));

  const langInstruction = config.language === 'vi' 
    ? "Output warning messages in Vietnamese."
    : "Output warning messages in English.";

  const prompt = `
    Audit this GTM tracking plan sample.
    Data: ${JSON.stringify(sample)}
    
    Checklist:
    1. GA4 Event Names should be snake_case.
    2. GTM Tag/Trigger names should be descriptive.
    3. Detect CONFLICTS: Are there 2 different tags firing on the exact same trigger/event? If so, warn about potential double counting.
    4. Check for logic errors (e.g., 'purchase' event without 'value' or 'currency').
    
    ${langInstruction}
    Return a JSON Array of strings (warnings). If perfect, return [].
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const text = response.text || "[]";
    useAppStore.getState().incrementAiUsage('audit');
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Audit Error:", error);
    throw error;
  }
}

// --- NEW FEATURES ---

/**
 * 4. Generate Regex for GTM
 */
export async function generateRegex(description: string): Promise<string> {
  const { ai, config } = getAiContext();

  const prompt = `
    You are a Regex expert for Google Tag Manager.
    Task: Create a Regular Expression based on the user's requirement.
    Requirement: "${description}"
    
    Rules:
    1. Output ONLY the regex string. Do not output markdown, explanations, or wrapping slashes (e.g., output ^(.*)success$ instead of /^(.*)success$/).
    2. The regex must be compatible with JavaScript/GTM.
    3. Optimize for performance.
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
    });
    
    let regex = response.text || "";
    // Clean up if the model adds code blocks despite instructions
    regex = regex.replace(/^```/, "").replace(/```$/, "").trim();
    return regex;
  } catch (error) {
    console.error("AI Regex Error:", error);
    throw error;
  }
}

/**
 * 5. Generate CSS Selector from HTML Snippet
 */
export async function generateCssSelector(htmlSnippet: string): Promise<string> {
  const { ai, config } = getAiContext();

  const prompt = `
    You are a Frontend Developer expert in DOM selection.
    Task: Identify the best, most stable CSS Selector for the element in the provided HTML snippet.
    
    HTML Snippet:
    ${htmlSnippet.substring(0, 5000)}
    
    Rules:
    1. Prioritize IDs first, then unique Class names, then Attributes (e.g., [name="submit"]).
    2. Avoid using generic tags like 'div > div > button' if possible.
    3. Output ONLY the selector string. No explanations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
    });
    return (response.text || "").trim();
  } catch (error) {
    console.error("AI Selector Error:", error);
    throw error;
  }
}

/**
 * 6. Auto-Tagging: HTML Source -> Tracking Plan
 */
export async function generateAutoTrackingPlan(htmlContent: string): Promise<TrackingRow[]> {
  const { ai, config } = getAiContext();

  const prompt = `
    You are a Google Analytics 4 (GA4) Implementation Expert.
    
    Task: Analyze the provided HTML source code and generate a GTM Tracking Plan.
    
    HTML Content (Truncated):
    ${htmlContent.substring(0, 25000)}
    
    Instructions:
    1. Identify interactive elements: Buttons (Add to Cart, Submit, Sign Up), Links (Phone, Email, External), Forms.
    2. Suggest a GA4 Event Name for each element (e.g., 'add_to_cart', 'generate_lead', 'click_cta').
    3. Generate specific Trigger Names and Tag Names.
    4. For 'eventLabel', try to use the button text or ID.
    
    Output Format: Strict JSON Array of objects matching this interface:
    interface TrackingRow {
      "Event Name GA4": string; 
      "Tag Name in Google Tag Manager": string;
      "Trigger Name in Google Tag Manager": string;
      "event": string;        // "custom_event" or "click"
      "eventCategory": string; 
      "eventAction": string;   
      "eventLabel": string;    
      "Page Path": string;      // Leave empty
    }
    
    IMPORTANT: Return ONLY the JSON Array. No markdown formatting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Flash is better for large context window needed for HTML
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "[]";
    const data = JSON.parse(text);
    useAppStore.getState().incrementAiUsage('mapping'); // Reuse metric or add new one
    return data;
  } catch (error) {
    console.error("Auto-Tagging Error:", error);
    throw error;
  }
}

/**
 * 7. Generate DataLayer Documentation (Spec)
 */
export async function generateTechnicalSpec(rows: TrackingRow[]): Promise<string> {
  const { ai, config } = getAiContext();

  const sample = rows.filter(r => r["event"]).map(r => ({
    eventName: r["Event Name GA4"],
    triggerEvent: r["event"],
    params: {
        category: r["eventCategory"],
        action: r["eventAction"],
        label: r["eventLabel"]
    }
  }));

  const lang = config.language === 'vi' ? 'Vietnamese' : 'English';

  const prompt = `
    Act as a Technical Lead. Write a developer documentation (Technical Spec) for implementing the Data Layer on a website.
    
    Data Points to Implement:
    ${JSON.stringify(sample)}
    
    Requirements:
    1. Output Format: Markdown.
    2. Language: ${lang}.
    3. Structure:
       - Introduction
       - General Implementation Guide (window.dataLayer = window.dataLayer || [])
       - Event Specifications (Create a table or section for each event showing the code snippet).
    4. Style: Professional, concise, ready to copy-paste to Jira/Confluence.
  `;

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
    });
    return response.text || "Failed to generate documentation.";
  } catch (error) {
    console.error("Spec Gen Error:", error);
    throw error;
  }
}

/**
 * 8. Chat with Data (Copilot)
 */
export async function chatWithData(
    history: {role: 'user' | 'model', text: string}[], 
    currentRows: TrackingRow[], 
    userMessage: string
): Promise<string> {
    const { ai, config } = getAiContext();

    // Summarize data to save context window tokens
    const dataSummary = currentRows.map(r => 
        `${r["Tag Name in Google Tag Manager"]} -> Triggers on: ${r["event"]}`
    ).join('\n');

    const systemInstruction = `
        You are GTM Copilot, an AI assistant inside a GTM Generator tool.
        
        Current Project Context (Summary of Tracking Plan):
        ${dataSummary.substring(0, 10000)} // Limit context
        
        Your Capabilities:
        1. Answer questions about the current tracking plan.
        2. Write Regex for triggers.
        3. Write Custom JavaScript for variables.
        4. Explain GTM concepts.
        
        Language: ${config.language === 'vi' ? 'Vietnamese' : 'English'}.
        Style: Helpful, technical, concise.
    `;

    // Construct chat history
    // Note: Google GenAI SDK handles history via 'history' param in startChat, 
    // but here we are stateless for simplicity, so we pass context in prompt or use multi-turn if we refactored.
    // For this implementation, we will use a single turn generation with history embedded to ensure state persistence in the prompt.
    
    const fullPrompt = `
        ${systemInstruction}
        
        Previous Conversation:
        ${history.map(h => `${h.role === 'user' ? 'User' : 'AI'}: ${h.text}`).join('\n')}
        
        User: ${userMessage}
        AI:
    `;

    try {
        const response = await ai.models.generateContent({
            model: config.model,
            contents: fullPrompt,
        });
        return response.text || "I didn't understand that.";
    } catch (error) {
        console.error("Chat Error:", error);
        throw error;
    }
}
