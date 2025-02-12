const express = require("express");
const { fetchTime, fetchLocation } = require("../controllers/timeLocationController");

const router = express.Router();

router.get("/time", fetchTime);
router.get("/location", fetchLocation);

module.exports = router;
