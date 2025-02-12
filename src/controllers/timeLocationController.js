const { getCurrentTime, getUserLocation } = require("../services/timeLocationService");

// Get time
const fetchTime = (req, res) => {
    res.json({ time: getCurrentTime() });
};

// Get location
const fetchLocation = async (req, res) => {
    const location = await getUserLocation();
    res.json({ location });
};

module.exports = { fetchTime, fetchLocation };
