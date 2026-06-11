import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Security and parsing middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// The Secure API Route
app.post('/api/chat', async (req, res) => {
    try {
        // Grab the secret key from Render's Environment Variables
        const apiKey = process.env.GEMINI_API_KEY;
        
        if (!apiKey) {
            return res.status(500).json({ error: "Server missing API key configuration." });
        }

        const { contents, systemInstruction } = req.body;

        // Fetch from Google securely on the backend
        const googleRes = await fetch(`https://generativelanguagemodel.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: contents,
                systemInstruction: systemInstruction,
                tools: [{ googleSearchGrounding: {} }]
            })
        });

        if (googleRes.status === 429) {
            return res.status(429).json({ error: "API capacity reached." });
        }

        const data = await googleRes.json();
        res.json(data);

    } catch (error) {
        console.error("Backend Error:", error);
        res.status(500).json({ error: "Internal server proxy error." });
    }
});

app.listen(PORT, () => {
    console.log(`Nexus Backend active on port ${PORT}`);
});
