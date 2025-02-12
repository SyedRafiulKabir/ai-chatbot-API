const axios = require("axios");
require("dotenv").config();

const getWeather = async (location) => {
    try {
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${process.env.WEATHER_API_KEY}&units=metric`);
        return `The weather in ${location} is ${response.data.weather[0].description} with a temperature of ${response.data.main.temp}°C.`;
    } catch (error) {
        return "I couldn't fetch the weather for that location.";
    }
};

module.exports = { getWeather };
