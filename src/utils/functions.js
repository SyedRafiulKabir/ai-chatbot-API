const axios = require("axios");
const ToDo = require("../models/todoModel");

/**
 * Get formatted current time for an IANA timezone (e.g. "Asia/Tokyo", "UTC").
 */
const getCurrentTime = async (timezone = "UTC") => {
    try {
        const formatted = new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            dateStyle: "full",
            timeStyle: "medium",
        }).format(new Date());
        return `The current time in ${timezone} is ${formatted}.`;
    } catch {
        return `I couldn't recognize the timezone "${timezone}". Please use a valid IANA timezone like "UTC", "America/New_York", or "Asia/Dhaka".`;
    }
};

/**
 * Fetch current weather for a city using OpenWeatherMap.
 */
const getWeather = async (city) => {
    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey || apiKey.startsWith("<your-")) {
        return `Weather lookup for "${city}" is disabled because WEATHER_API_KEY is not configured in .env. Add a free OpenWeatherMap key to enable live weather.`;
    }

    try {
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: { q: city, appid: apiKey, units: "metric" },
                timeout: 8000,
            }
        );
        const { main, weather, name } = response.data;
        return `The weather in ${name} is ${weather[0].description} with a temperature of ${main.temp}°C (feels like ${main.feels_like}°C, humidity ${main.humidity}%).`;
    } catch {
        return `I couldn't retrieve weather data for "${city}". Please check the city name.`;
    }
};

/**
 * Retrieve all To-Do items for the authenticated user from MongoDB.
 */
const getToDoList = async (userId) => {
    try {
        const todos = await ToDo.find({ userId }).sort({ createdAt: -1 });
        if (!todos.length) {
            return "Your to-do list is currently empty.";
        }
        const lines = todos.map(
            (t, idx) => `${idx + 1}. [${t.completed ? "Done" : "Pending"}] ${t.task}`
        );
        return `Here is your to-do list:\n${lines.join("\n")}`;
    } catch {
        return "I couldn't retrieve your to-do list right now.";
    }
};

/**
 * Add a new To-Do item for the authenticated user in MongoDB.
 */
const addToDoItem = async (userId, task) => {
    if (!task || !task.trim()) {
        return "Please provide a task description to add.";
    }
    try {
        const todo = await ToDo.create({ userId, task: task.trim() });
        return `Added "${todo.task}" to your to-do list.`;
    } catch {
        return "I couldn't save that to-do item right now.";
    }
};

module.exports = { getCurrentTime, getWeather, getToDoList, addToDoItem };
