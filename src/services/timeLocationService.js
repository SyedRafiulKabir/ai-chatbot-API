const axios = require("axios");

// Get current time
const getCurrentTime = () => {
    return new Date().toLocaleString();
};

// Get user location based on IP
const getUserLocation = async () => {
    try {
        const response = await axios.get("http://ip-api.com/json/");
        const { city, country } = response.data;
        return `${city}, ${country}`;
    } catch (error) {
        return "Location not available";
    }
};

module.exports = { getCurrentTime, getUserLocation };
