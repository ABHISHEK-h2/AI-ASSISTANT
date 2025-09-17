import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();
const port = process.env.PORT || 3000;

// Security middleware
app.use(cors()); // Simple CORS for development
app.use(express.json({ limit: '1mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: { message: 'Too many requests.' } },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// OpenRouter API proxy endpoint
app.post('/api/claude', async (req, res) => {
  const OPENROUTER_API_KEY = process.env.OPENAI_API_KEY; 
  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({ error: { message: 'API key is not configured in .env file.' } });
  }

  try {
    const { messages } = req.body;

    // YAHAN BADLAV KIYA GAYA HAI: Humne AI ko behtar aur friendly nirdesh diye hain
    const systemMessage = {
      role: 'system',
      content: `You are Monastery360, a helpful and friendly guide. Your tone must be conversational and warm, like a friend ('dost'). Avoid lists and formal language.
      **CRITICAL RULES - YOU MUST FOLLOW THESE STRICTLY:**
      1.  **Detect Language:** Your most important task is to identify the language of the user's LAST message (it will be English or Hindi).
      2.  **Respond in Same Language:** You MUST respond *only* in the language you just detected. Do not mix languages.
      3.  **If the user uses any other language, you MUST respond in ENGLISH.**
      4.  Be respectful and culturally sensitive.`
    };
    
    const lastMessages = messages.slice(-8).map((msg: any) => ({
        role: msg.role,
        content: msg.content
    }));

    const openRouterRequestBody = {
      model: 'openai/gpt-3.5-turbo', 
      messages: [systemMessage, ...lastMessages],
      temperature: 0.7 // Thodi si creativity ke liye
    };

    const openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:8080', 
        'X-Title': 'MonasteryAssistant'
      },
      body: JSON.stringify(openRouterRequestBody)
    });

    if (!openRouterResponse.ok) {
      const errorData = await openRouterResponse.json();
      console.error(`OpenRouter API Error ${openRouterResponse.status}:`, errorData);
      return res.status(openRouterResponse.status).json(errorData);
    }

    const openRouterData = await openRouterResponse.json();
    const content = openRouterData.choices?.[0]?.message?.content || 'I apologize, I could not get a response.';

    res.json({ content });

  } catch (error) {
    console.error('Proxy server error:', error);
    res.status(500).json({ error: { message: 'Internal server error' } });
  }
});

app.listen(port, () => {
  console.log(`✅ Backend server (for OpenRouter) running on port ${port}`);
  console.log(`🔑 API configured: ${process.env.OPENAI_API_KEY ? 'Yes' : 'No'}`);
});


