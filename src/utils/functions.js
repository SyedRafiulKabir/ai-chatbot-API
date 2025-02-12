const moment = require("moment-timezone");
const axios = require("axios");

// Function 1: Get current time & location
const getCurrentTime = async (timezone = "UTC") => {
    try {
        const now = moment().tz(timezone).format("MMMM Do YYYY, h:mm:ss a");
        return `The current time in ${timezone} is ${now}.`;
    } catch (error) {
        return "I couldn't determine the time. Please check the timezone format.";
    }
};

// Function 2: Get weather information
const getWeather = async (city) => {
    try {
        const apiKey = process.env.WEATHER_API_KEY;
        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        const { main, weather } = response.data;
        return `The weather in ${city} is ${weather[0].description} with a temperature of ${main.temp}°C.`;
    } catch (error) {
        return "I couldn't retrieve the weather data. Please check the city name.";
    }
};

// Function 3: Show To-Do List
const getToDoList = async (userId) => {
    try {
        // Here, you could fetch user-specific tasks from a database
        return `Here is your to-do list: 1. Complete chatbot API, 2. Test function calling, 3. Deploy the project.`;
    } catch (error) {
        return "I couldn't retrieve your To-Do list.";
    }
};

module.exports = { getCurrentTime, getWeather, getToDoList };
