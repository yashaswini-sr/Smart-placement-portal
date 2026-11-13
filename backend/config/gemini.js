
const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const callGemini = async (prompt) => {
  const maxRetries = 3;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.post(
        `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
          },
        },
        {
          timeout: 120000,
        }
      );

      return response.data.candidates[0].content.parts[0].text;

    } catch (error) {
      const status = error.response?.status;
console.error("Gemini API Error:", status);

console.error(
  "Gemini Error Details:",
  JSON.stringify(error.response?.data, null, 2)
);

      if (status !== 503 || attempt === maxRetries) {
        throw error;
      }

      const waitTime = 2000 * Math.pow(2, attempt);

      console.log(`Retrying Gemini in ${waitTime / 1000} seconds...`);

      await delay(waitTime);
    }
  }
};

module.exports = { callGemini };
