const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const API_KEY = process.env.API_KEY;

app.post('/api/gemini', async (req,res)=>{
  console.log("🔥 Handler Masuk");
  console.log("Body:", req.body);

  try{
    const prompt = req.body.prompt;
    if(!prompt){
      return res.json({ reply: "Prompt kosong." });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7
          }
        })
      }
    );

    const data = await response.json();

    console.log("Status:", response.status);
    console.log("Response:", data);

    if(!response.ok){
      return res.json({ reply: "Gemini error: " + JSON.stringify(data.error) });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "AI tidak mengembalikan teks.";

    console.log("✅ Reply:", reply);

    res.json({ reply });

  }catch(err){
    console.error("💥 ERROR:", err);
    res.json({ reply: "Terjadi error di server." });
  }
});

app.listen(PORT, ()=>{
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
