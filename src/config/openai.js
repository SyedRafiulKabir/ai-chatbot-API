const { OpenAI } = require("openai");
const axios = require("axios");
const {
    getCurrentTime,
    getWeather,
    getToDoList,
    addToDoItem,
} = require("../utils/functions");

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
const DEFAULT_MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = [
    "You are a helpful, concise, and friendly AI assistant.",
    "You can answer general questions, explain code using Markdown, and call tools to check the current time, check the weather, or view and add items to the user's To-Do list.",
    "When a tool returns information, summarize it clearly for the user.",
].join(" ");

const TOOLS = [
    {
        type: "function",
        function: {
            name: "getCurrentTime",
            description: "Get the current date and time for a specified IANA timezone.",
            parameters: {
                type: "object",
                properties: {
                    timezone: {
                        type: "string",
                        description: "IANA timezone such as UTC, Asia/Tokyo, America/New_York",
                    },
                },
            },
        },
    },
    {
        type: "function",
        function: {
            name: "getWeather",
            description: "Get current weather information for a city.",
            parameters: {
                type: "object",
                properties: {
                    city: {
                        type: "string",
                        description: "City name, e.g. Tokyo, London, Dhaka",
                    },
                },
                required: ["city"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "getToDoList",
            description: "Retrieve the authenticated user's current To-Do list.",
            parameters: {
                type: "object",
                properties: {},
            },
        },
    },
    {
        type: "function",
        function: {
            name: "addToDoItem",
            description: "Add a new task to the authenticated user's To-Do list.",
            parameters: {
                type: "object",
                properties: {
                    task: {
                        type: "string",
                        description: "The task text to add to the To-Do list",
                    },
                },
                required: ["task"],
            },
        },
    },
];

/**
 * Fallback IP-based location lookup when no city/timezone is specified.
 */
const getUserLocation = async () => {
    try {
        const response = await axios.get("http://ip-api.com/json/", { timeout: 4000 });
        return {
            city: response.data.city || "London",
            timezone: response.data.timezone || "UTC",
        };
    } catch {
        return { city: "London", timezone: "UTC" };
    }
};

/**
 * Execute a named tool requested by the AI model.
 */
const executeToolCall = async (name, rawArgs, userId) => {
    let args = {};
    try {
        args = rawArgs ? JSON.parse(rawArgs) : {};
    } catch {
        args = {};
    }

    if (name === "getCurrentTime") {
        const timezone = args.timezone || (await getUserLocation()).timezone;
        return getCurrentTime(timezone);
    }
    if (name === "getWeather") {
        const city = args.city || (await getUserLocation()).city;
        return getWeather(city);
    }
    if (name === "getToDoList") {
        return getToDoList(userId);
    }
    if (name === "addToDoItem") {
        return addToDoItem(userId, args.task);
    }
    return "Requested tool is not supported.";
};

/**
 * Demo-mode response when no AI API key is configured, so the app can still be previewed.
 */
const generateDemoResponse = async (message, userId) => {
    const lower = message.toLowerCase();
    if (lower.includes("time")) {
        const reply = await getCurrentTime("UTC");
        return { reply: `${reply}\n\n*(Demo Mode: Add \`AI_API_KEY\` in \`ai-chatbot-API/.env\` for full Gemini AI responses.)*`, toolUsed: "getCurrentTime" };
    }
    if (lower.includes("todo") || lower.includes("to-do") || lower.includes("task")) {
        const addMatch = message.match(/add\s+["']?(.+?)["']?(?:\s+to\s+my\s+to-?do.*)?$/i);
        if (addMatch && addMatch[1] && !lower.startsWith("show")) {
            const reply = await addToDoItem(userId, addMatch[1]);
            return { reply, toolUsed: "addToDoItem" };
        }
        const reply = await getToDoList(userId);
        return { reply, toolUsed: "getToDoList" };
    }
    return {
        reply: `**Demo Mode Active** — You said: *"${message}"*\n\nTo enable live **Google Gemini** responses, add your free \`AI_API_KEY\` from Google AI Studio to \`ai-chatbot-API/.env\`.`,
        toolUsed: null,
    };
};

/**
 * Generate an AI response using Google Gemini (or any OpenAI-compatible provider).
 * Returns { reply, toolUsed }.
 */
const generateAIResponse = async (message, userId, conversationHistory = []) => {
    const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey.startsWith("<your-")) {
        return generateDemoResponse(message, userId);
    }

    const client = new OpenAI({
        apiKey,
        baseURL: process.env.AI_BASE_URL || DEFAULT_BASE_URL,
    });
    const model = process.env.AI_MODEL || DEFAULT_MODEL;

    try {
        const messages = [
            { role: "system", content: SYSTEM_PROMPT },
            ...conversationHistory.slice(-20).map(({ role, content }) => ({
                role: role === "assistant" ? "assistant" : "user",
                content,
            })),
            { role: "user", content: message },
        ];

        const firstResponse = await client.chat.completions.create({
            model,
            messages,
            tools: TOOLS,
            temperature: 0.7,
        });

        const assistantMsg = firstResponse.choices[0].message;

        if (assistantMsg.tool_calls && assistantMsg.tool_calls.length > 0) {
            const toolCall = assistantMsg.tool_calls[0];
            const toolName = toolCall.function.name;
            const toolResult = await executeToolCall(
                toolName,
                toolCall.function.arguments,
                userId
            );

            const followUp = await client.chat.completions.create({
                model,
                messages: [
                    ...messages,
                    assistantMsg,
                    {
                        role: "tool",
                        tool_call_id: toolCall.id,
                        content: toolResult,
                    },
                ],
                temperature: 0.7,
            });

            return {
                reply: followUp.choices[0].message.content || toolResult,
                toolUsed: toolName,
            };
        }

        return {
            reply: assistantMsg.content || "I'm not sure how to respond to that.",
            toolUsed: null,
        };
    } catch (error) {
        console.error("❌ AI API Error:", error.message);
        throw new Error("Failed to generate AI response. Check your AI_API_KEY and AI_MODEL configuration.");
    }
};

module.exports = generateAIResponse;
