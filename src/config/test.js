require("dotenv").config(); // Load .env file
const axios = require("axios");

const testOpenAI = async () => {
    try {
        console.log("🔍 OpenAI Key:", process.env.OPENAI_API_KEY); // Debugging line

        const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: "Hello, how are you?" }],
                max_tokens: 50,
            },
            {
                headers: {
                    "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );
        
        console.log("✅ OpenAI Response:", response.data);
    } catch (error) {
        console.error("❌ OpenAI API Error:", error.response?.data || error.message);
    }
};

testOpenAI();
