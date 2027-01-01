const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");
const { getCurrentTime, getWeather } = require("../src/utils/functions");

describe("AI Chatbot API - Health & Security", () => {
    it("GET /api/health returns 200 ok", async () => {
        const res = await request(app).get("/api/health");
        assert.equal(res.status, 200);
        assert.equal(res.body.status, "ok");
    });

    it("GET /api/chat/conversations rejects unauthenticated requests with 401", async () => {
        const res = await request(app).get("/api/chat/conversations");
        assert.equal(res.status, 401);
    });

    it("GET /api/todos rejects unauthenticated requests with 401", async () => {
        const res = await request(app).get("/api/todos");
        assert.equal(res.status, 401);
    });

    it("POST /api/auth/register validates short passwords", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ username: "junior", email: "junior@example.com", password: "123" });
        assert.equal(res.status, 400);
        assert.match(res.body.message, /at least 6 characters/i);
    });

    it("GET /unknown-route returns 404 JSON", async () => {
        const res = await request(app).get("/api/does-not-exist");
        assert.equal(res.status, 404);
    });
});

describe("AI Tool Utilities", () => {
    it("getCurrentTime formats a valid timezone", async () => {
        const result = await getCurrentTime("UTC");
        assert.match(result, /The current time in UTC is/i);
    });

    it("getCurrentTime handles an invalid timezone gracefully", async () => {
        const result = await getCurrentTime("Mars/Olympus");
        assert.match(result, /couldn't recognize the timezone/i);
    });

    it("getWeather returns a friendly setup message when WEATHER_API_KEY is missing", async () => {
        const prev = process.env.WEATHER_API_KEY;
        delete process.env.WEATHER_API_KEY;
        const result = await getWeather("Tokyo");
        assert.match(result, /WEATHER_API_KEY is not configured/i);
        if (prev) process.env.WEATHER_API_KEY = prev;
    });
});
