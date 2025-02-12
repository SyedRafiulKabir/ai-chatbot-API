require("dotenv").config();
const { OpenAI } = require("openai");
const axios = require("axios");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY});
console.log("🔍 OpenAI Key:", process.env.OPENAI_API_KEY); // Debugging line
const { getCurrentTime, getWeather, getToDoList } = require("../utils/functions");

// Function to get user's location from IP
const getUserLocation = async () => {
    try {
        const response = await axios.get("http://ip-api.com/json/");
        return { city: response.data.city, timezone: response.data.timezone };
    } catch (error) {
        console.error("❌ Error fetching user location:", error);
        return { city: "Unknown", timezone: "UTC" }; // Fallback
    }
};

const generateAIResponse = async (message, userId, conversationHistory = []) => {
    try {
        // Prepare conversation history
        const messages = conversationHistory.map(({ sender, text }) => ({
            role: sender === "user" ? "user" : "assistant",
            content: text,
        }));

        messages.push({ role: "user", content: message });

        // Call OpenAI with function calling capability
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo",
            messages,
            functions: [
                {
                    name: "getCurrentTime",
                    description: "Get the current time for a specified location.",
                    parameters: { type: "object", properties: { timezone: { type: "string" } } },
                },
                {
                    name: "getWeather",
                    description: "Get the weather information for a city.",
                    parameters: { type: "object", properties: { city: { type: "string" } } },
                },
                {
                    name: "getToDoList",
                    description: "Retrieve the user's To-Do list.",
                    parameters: { type: "object", properties: { userId: { type: "string" } } },
                },
            ],
            temperature: 0.7,
        });

        const botResponse = response.choices[0].message;
        
        // If the response suggests calling a function
        if (botResponse.function_call) {
            const { name, arguments: args } = botResponse.function_call;
            let functionResponse = "I couldn't process that request.";

            if (name === "getCurrentTime") {
                const timezone = args.timezone ? args.timezone : (await getUserLocation()).timezone;
                functionResponse = await getCurrentTime(timezone);
            } else if (name === "getWeather") {
                const city = args.city ? args.city : (await getUserLocation()).city;
                functionResponse = await getWeather(city);
            } else if (name === "getToDoList") {
                functionResponse = await getToDoList(userId);
            }

            return functionResponse;
        }

        return botResponse.content;
    } catch (error) {
        console.error("❌ OpenAI API Error:", error);
        return "I couldn't process your request. Please try again.";
    }
};

module.exports = generateAIResponse;
