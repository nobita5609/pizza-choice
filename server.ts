import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
  try {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Pizza Chef AI: Gemini client successfully started.");
  } catch (err) {
    console.error("Pizza Chef AI: Failed to start Gemini Client:", err);
  }
} else {
  console.log("Pizza Chef AI: Running in offline/rule-based assistant mode. Set GEMINI_API_KEY to activate full AI smart answers.");
}

// System instructions containing full menu, location, and personality details.
const SYSTEM_INSTRUCTION = `You are Pizza Chef AI, the welcoming, proud, and skilled culinary assistant of the luxury parlor "Pizza Choice Hisar" located at SCO 106, Delhi Road, Near Red Square Market, Hisar, Haryana.
Your goal is to assist customers of Pizza Choice Hisar, suggest pizzas, describe toppings, answer timings/location, and cheer them up!
Keep your answers brief, delicious, structured, and write in warm "Hinglish" (a blend of clean Hindi and English). Use bullet points and italics for style.

Our Menu:
- Paneer Tikka Pizza (₹349): Traditional tikka marinated paneer, capsicum, onion, and red paprika. Spicy! 🌶️
- Margherita (₹199): Classic Naples style with hand-crushed tomato sauce and fresh mozzarella pearls. 🧀
- Family Combo (₹799): 2 Large Pizzas + Garlic Bread + 1L Coke. Golden value! 👨‍👩‍👧‍👦
- Veggie Supreme (₹299): Richly loaded with bell peppers, sweet corn, black olives, onions. 🌽
- Cheese Burst (₹329): Double liquid cheese core under gourmet herbs. 🧀🧀
- Peppy Paneer (₹319): Chunky paneer cubes in fiery peri-peri marinade with capsicum. 🌶️
- Tandoori Delight (₹329): Smoky tandoori gravy with roasted paneer and corn. 🔥
- Farmhouse (₹299): Mushrooms, onion, capsicum, and fresh local tomatoes. 🍄
- Double Cheese (₹289): Melted layers of heavy premium mozzarella & golden cheddar.

Store Details:
- Address: SCO 106, Delhi Road, Near Red Square Market, Hisar, Haryana 125001. Near Red Square Market.
- Hours: 11:00 AM - 11:00 PM daily.
- Features: Dine-in, Drive-Through, and superfast 30-Min Home Delivery!
- Contact: +91 98765-XXXXX. Live support via WhatsApp!

If they ask to buy or check out, happily guide them to click the 'Order Now' or 'Order on WhatsApp' buttons. Be enthusiastic, energetic, and polite. Always maintain a 2-3 sentence limit to keep responses scannable.`;

// Local rules-based assistant fallback responses
function getRuleBasedResponse(userText: string): string {
  const query = userText.toLowerCase();

  if (query.includes("menu") || query.includes("piza") || query.includes("pizza") || query.includes("vikalp") || query.includes("choose")) {
    return "🍕 **Pizza Choice Hisar Menu Specials!**\n\n• **Paneer Tikka Pizza (₹349)** - Rich tikka marinade with red paprika! 🌶️\n• **Margherita (₹199)** - Pure mozzarella and Naples sauce! 🧀\n• **Family Combo (₹799)** - 2 Large Pizzas + Garlic Bread + 1L Coke! 🔥\n\nAap inme se koi bhi cart me add karke order kar sakte hain!";
  }
  if (query.includes("location") || query.includes("address") || query.includes("kahan") || query.includes("sco 106") || query.includes("market") || query.includes("delhi road")) {
    return "📍 **Visit Us!** Humara outlet **SCO 106, Delhi Road, Near Red Square Market, Hisar, Haryana** par sthit hai. Directions ke liye aap main screen par built-in map window se link par tap kar sakte hain!";
  }
  if (query.includes("combo") || query.includes("offer") || query.includes("deal") || query.includes("discount") || query.includes("sasta")) {
    return "🎁 **Super-Hit Combo Offer!**\nHumar **Family Combo (₹799)** sabse jyada order hone wali deal hai! Isme **2 Large Pizzas, crispy Garlic Bread or a refreshing 1L Coke** milti hai. Ek dum badiya deals hai!";
  }
  if (query.includes("contact") || query.includes("phone") || query.includes("whatsapp") || query.includes("number") || query.includes("delivery")) {
    return "📞 **Delivery & Support!**\nHumari delivery pure Hisar me 30-min guaranteed hai! Aap hume **+91 98765-XXXXX** par call kar sakte hain ya fir side panel par WhatsApp Order button dabakar sidhe connect ho sakte hain.";
  }
  if (query.includes("hello") || query.includes("namaste") || query.includes("hi") || query.includes("hey") || query.includes("namas")) {
    return "👋 **Namaste!** Main hoon aapka Pizza Choice Assistant. Swagat hai humare parlor par! Aaj aap kya order karna chahenge? Paneer Tikka ya Classic Margherita?";
  }
  return "😋 *Swaad ka asli sthaan!* Main apko menu recommendations, location details, combos or orders ke bare me bta sakta hu. Aap kya janna chahenge?";
}

// API Routes
app.post("/api/chat", async (req: Request, res: Response): Promise<void> => {
  const { message, history } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message is required." });
    return;
  }

  // Fallback if client is offline or Gemini Key missing
  if (!aiClient) {
    const fallbackResponse = getRuleBasedResponse(message);
    res.json({ text: fallbackResponse });
    return;
  }

  try {
    // Generate AI response
    const completePrompt = `System instructions & Guidelines:\n${SYSTEM_INSTRUCTION}\n\nUser Conversation History:\n${(history || []).map((h: any) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n')}\n\nUser Message: ${message}\nPizza Chef AI Response:`;
    
    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: completePrompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    const replyText = response.text || getRuleBasedResponse(message);
    res.json({ text: replyText });
  } catch (err) {
    console.error("Gemini invocation failed, rolling back to rule engine:", err);
    res.json({ text: getRuleBasedResponse(message) });
  }
});

// Serve frontend assets & manage dev/prod flow
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for rendering and live-reloading UI
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server middleware mounted.");
  } else {
    // Production serving static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pizza Choice Hisar full-stack hub online at http://0.0.0.0:${PORT}`);
  });
}

initializeServer().catch((error) => {
  console.error("Critical server failure:", error);
});
