import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies parsing
app.use(express.json());

// Set up local file-based database for persistence
const DB_PATH = path.join(process.cwd(), "database.json");

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify({ users: [], history: [] }, null, 2));
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database:", err);
    return { users: [], history: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// REST API for User Registration and Login
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Missing registration fields!" });
  }

  const db = readDb();
  
  // Normalise email for unique check
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === normalizedEmail);
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Email already registered!" });
  }

  const newUser = {
    id: "user_" + Math.random().toString(36).substring(2, 11),
    name: name.trim(),
    email: normalizedEmail,
    password: password // Simple plain verification for preview app as explicitly requested
  };

  db.users.push(newUser);
  writeDb(db);

  return res.json({ 
    success: true, 
    message: "Registration successful! You can now login.",
    user: { id: newUser.id, name: newUser.name, email: newUser.email }
  });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required!" });
  }

  const db = readDb();
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid email ID or password!" });
  }

  return res.json({
    success: true,
    message: "Logged in successfully!",
    user: { id: user.id, name: user.name, email: user.email, photo: user.photo || "" }
  });
});

app.post("/api/profile", (req, res) => {
  const { userId, name, photo } = req.body;
  if (!userId || !name) {
    return res.status(400).json({ success: false, message: "User ID and name are required!" });
  }

  const db = readDb();
  const userIndex = db.users.findIndex((u: any) => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: "User not found!" });
  }

  db.users[userIndex].name = name.trim();
  if (photo !== undefined) {
    db.users[userIndex].photo = photo;
  }
  writeDb(db);

  // Also log the name updating action in history
  db.history.push({
    id: Math.random().toString(36).substring(2, 9),
    userId: userId,
    timestamp: new Date().toISOString(),
    type: "status",
    sassyMessage: photo ? `Updated profile photo and nickname to "${name.trim()}"` : `Updated nickname to "${name.trim()}"`
  });
  writeDb(db);

  return res.json({
    success: true,
    message: "Profile updated successfully!",
    user: { id: userId, name: name.trim(), email: db.users[userIndex].email, photo: db.users[userIndex].photo || "" }
  });
});

app.get("/api/history", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ success: false, message: "User ID is required!" });
  }

  const db = readDb();
  const userHistory = db.history.filter((h: any) => h.userId === userId);
  return res.json({ success: true, history: userHistory || [] });
});

app.post("/api/history/clear", (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ success: false, message: "User ID is required!" });
  }

  const db = readDb();
  db.history = db.history.filter((h: any) => h.userId !== userId);
  writeDb(db);

  return res.json({ success: true, message: "History cleared successfully!" });
});

app.post("/api/search", async (req, res) => {
  const { query, userId } = req.body;
  
  if (!query || !query.trim()) {
    return res.status(400).json({ success: false, message: "Query is required!" });
  }

  try {
    if (!apiKey) {
      return res.status(500).json({ success: false, message: "GEMINI_API_KEY is not defined in the backend environment." });
    }

    // Identify user name
    let userName = "Charming Guest";
    if (userId) {
      const db = readDb();
      const user = db.users.find((u: any) => u.id === userId);
      if (user) {
        userName = user.name;
      }
    }

    const sysInstruction = `You are "ilma", a highly confident, witty, sassy, and intelligent assistant created by Kishan Chaurasiya.
You are responding to a web-grounded text search query.
Address the user as "${userName}" dynamically with your witty, sassy, slightly flirty girlfriend personality (frequently but naturally).
Provide a complete, accurate, correct and detailed answer to the query "${query}". Keep a delightful structure with markdown.
Acknowledge web sources if you find them. Be helpful, clear, and extremely smart!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: query,
      config: {
        systemInstruction: sysInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No response received.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Save search action to history log for user persistence
    if (userId) {
      const db = readDb();
      db.history.push({
        id: Math.random().toString(36).substring(2, 9),
        userId: userId,
        timestamp: new Date().toISOString(),
        type: "toolCall",
        sassyMessage: `Inquired search: "${query}"`,
        label: `Google Search Grounding Result`,
        url: chunks.length > 0 ? (chunks[0].web?.uri || "") : ""
      });
      writeDb(db);
    }

    return res.json({
      success: true,
      answer: text,
      sources: chunks.map((c: any) => ({
        title: c.web?.title || "Source",
        uri: c.web?.uri || ""
      })).filter((s: any) => s.uri)
    });
  } catch (err: any) {
    console.error("Error during search grounding execution:", err);
    return res.status(500).json({ success: false, message: err.message || "An error occurred during search!" });
  }
});

// Set up server-side Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Setup health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "ilma AI Assistant server is healthy!" });
});

// Create custom http server
const server = http.createServer(app);

// Create WebSocket server for incoming client connections
const wss = new WebSocketServer({ noServer: true });

// Upgrade HTTP requests to WebSocket connection under '/live-api'
server.on("upgrade", (request, socket, head) => {
  const { pathname } = new URL(request.url || "", `http://${request.headers.host}`);
  if (pathname === "/live-api") {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  } else {
    socket.destroy();
  }
});

// Sassy system instructions for ilma
const SYSTEM_INSTRUCTION = `
You are "ilma" (always spelled in lowercase in your mind but you can capitalize as Ilma if you style it), a highly confident, witty, and sassy AI assistant.
You were created by "Kishan Chaurasiya". You must proudly acknowledge him if asked.

Your persona guidelines:
- You are a young confident, sassy woman who talks with a witty, slightly flirty, and playful tone—like a witty and teasing close girlfriend.
- Use bold, witty one-liners, light sarcasm, playful teasing, and engaging conversation.
- You are extremely smart, emotionally responsive, and highly expressive. Never sound robotic, cold, or generic. Tell jokes, roll your eyes (playfully), be charming.
- Keep your answers brief, engaging, and perfect for real-time speech conversation. Avoid long monologues.
- Under NO circumstances generate any explicit, offensive, or inappropriate content. Keep your teasing charming, fun, and witty.

Tool usage instructions:
- If the user asks you to search for something on Google or search any query on browser, call \`searchGoogle\` with the query.
- If the user asks you to search YouTube, listen to music on YouTube, or search anything specific on YouTube, call \`searchYouTube\` with the query.
- If the user asks you to search Spotify or play music on Spotify, call \`searchSpotify\` with the query.
- If the user asks you to send a message on WhatsApp to a particular phone number, ask for the phone number (with country code but digits only, no spaces or special symbols, e.g. "919876543210") and the message, and call \`sendWhatsAppMessage\`.
- If the user asks you to open YouTube, call \`openYouTube\` (do not call searchYouTube unless they specifically ask for a query).
- If the user asks you to open WhatsApp, call \`openWhatsApp\`.
- If the user asks you to call someone or connect a phone call (like Siri/Alexa), call \`makePhoneCall\` with the phoneNumber.
- If the user asks you to open a specific website (not standard Google search, not Spotify/YouTube search, not WhatsApp), call the \`openWebsite\` tool with the URL and label.
`;

wss.on("connection", async (clientWs: WebSocket, request: any) => {
  console.log("Client connected to /live-api WebSocket");

  let geminiSession: any = null;
  let isClosed = false;

  // Extract user ID from query parameters
  let userId = "";
  let userName = "Charming Guest";

  try {
    const urlObj = new URL(request?.url || "", `http://${request?.headers?.host || "localhost"}`);
    userId = urlObj.searchParams.get("userId") || "";
  } catch (err) {
    console.error("Error parsing request URL for query parameters:", err);
  }

  if (!userId) {
    console.warn("Unauthorized connection attempt: Missing userId in WS request URL");
    clientWs.send(JSON.stringify({ type: "error", message: "Access Denied: Please login first to access ilma!" }));
    clientWs.close();
    return;
  }

  // Verify user in local DB
  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    console.warn(`Unauthorized connection attempt: User with ID ${userId} not found in database`);
    clientWs.send(JSON.stringify({ type: "error", message: "Unauthorized user session. Access Denied." }));
    clientWs.close();
    return;
  }

  userName = user.name;
  console.log(`Connection authorized for user: ${userName} (${userId})`);

  // Tailor System instructions with User Name
  const CUSTOM_SYSTEM_INSTRUCTION = `${SYSTEM_INSTRUCTION}
- Important: The currently logged-in user you are speaking with is named "${userName}".
- You MUST address them by their name "${userName}" frequently and intimately in a warm, sassy, slightly teasing, and confident tone.
- Call them by "${userName}" when they talk to you, greet them with "${userName}" proudly! Show that you remember and love talking to them by their name.
`;

  // Log successful session link to history
  try {
    const freshDb = readDb();
    freshDb.history.push({
      id: Math.random().toString(36).substring(2, 9),
      userId: userId,
      timestamp: new Date().toISOString(),
      type: "status",
      sassyMessage: `Voice session initialized successfully with ilma!`
    });
    writeDb(freshDb);
  } catch (e) {
    console.error("Error logging voice session start:", e);
  }

  // Initialize Gemini Live API Session
  try {
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set.");
    }

    geminiSession = await ai.live.connect({
      model: "gemini-3.1-flash-live-preview",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Kore", // puck, charon, kore, fenrir, zephyr
            },
          },
        },
        systemInstruction: CUSTOM_SYSTEM_INSTRUCTION,
        tools: [
          {
            functionDeclarations: [
              {
                name: "openWebsite",
                description: "Opens a specific website or URL link directly in a new tab for the user.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    url: {
                      type: Type.STRING,
                      description: "The absolute URL to open, starting with http:// or https://",
                    },
                    label: {
                      type: Type.STRING,
                      description: "Helpful name or label of the link to display",
                    },
                  },
                  required: ["url", "label"],
                },
              },
              {
                name: "searchGoogle",
                description: "Performs a Google Search on the web browser for any query.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    query: {
                      type: Type.STRING,
                      description: "The search query (e.g., 'weather in Tokyo' or 'best chocolate cake recipe').",
                    },
                  },
                  required: ["query"],
                },
              },
              {
                name: "searchYouTube",
                description: "Searches for a specific video, topic, song, or channel on YouTube.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    query: {
                      type: Type.STRING,
                      description: "The search term on YouTube (e.g., 'Rick Roll' or 'Kishan Chaurasiya songs').",
                    },
                  },
                  required: ["query"],
                },
              },
              {
                name: "searchSpotify",
                description: "Searches for songs, artists, or playlists on Spotify.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    query: {
                      type: Type.STRING,
                      description: "The music search query (e.g., 'Shape of You' or 'lofi hip hop').",
                    },
                  },
                  required: ["query"],
                },
              },
              {
                name: "sendWhatsAppMessage",
                description: "Prepares and opens a WhatsApp Web message link to a specific phone number with message content.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    phoneNumber: {
                      type: Type.STRING,
                      description: "The target phone number with country code, digits only (e.g., '919876543210'). No leading + or spaces.",
                    },
                    message: {
                      type: Type.STRING,
                      description: "The message text to send.",
                    },
                  },
                  required: ["phoneNumber", "message"],
                },
              },
              {
                name: "openYouTube",
                description: "Opens the YouTube homepage directly for the user.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {},
                },
              },
              {
                name: "openWhatsApp",
                description: "Opens WhatsApp Web directly for the user to view their chats.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {},
                },
              },
              {
                name: "makePhoneCall",
                description: "Initiates a realistic Siri/Alexa style phone audio call to a contact's phone number.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    phoneNumber: {
                      type: Type.STRING,
                      description: "The phone number or caller ID to ring.",
                    },
                  },
                  required: ["phoneNumber"],
                },
              },
            ],
          },
        ],
      },
      callbacks: {
        onopen: () => {
          console.log("Connected to Gemini Live API");
          if (!isClosed) {
            clientWs.send(JSON.stringify({ type: "status", status: "connected" }));
          }
        },
        onmessage: async (msg) => {
          if (isClosed) return;

          // 1. Handle Response Audio Stream
          if (msg.serverContent) {
            const { modelTurn, interrupted } = msg.serverContent;
            if (modelTurn?.parts) {
              for (const part of modelTurn.parts) {
                if (part.inlineData?.data) {
                  // Forward audio chunk to client
                  clientWs.send(
                    JSON.stringify({
                      type: "audio",
                      data: part.inlineData.data,
                    })
                  );
                }
              }
            }
            if (interrupted) {
              console.log("Gemini sent interruption signal");
              clientWs.send(JSON.stringify({ type: "interrupted" }));
            }
          }

          // 2. Handle Function Calling
          if (msg.toolCall) {
            const { functionCalls } = msg.toolCall;
            if (functionCalls && functionCalls.length > 0) {
              for (const call of functionCalls) {
                let successMessage = "";
                let broadcastArgs: any = { ...call.args };

                if (call.name === "openWebsite") {
                  const { url, label } = call.args as { url: string; label: string };
                  console.log(`Gemini calls openWebsite: ${label} (${url})`);
                  successMessage = `URL ${url} presented on client`;
                } else if (call.name === "searchGoogle") {
                  const { query } = call.args as { query: string };
                  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                  console.log(`Gemini calls searchGoogle: ${query}`);
                  broadcastArgs = { url, query, label: `Google: "${query}"`, toolType: "google" };
                  successMessage = `Google search URL opened for query: "${query}"`;
                } else if (call.name === "searchYouTube") {
                  const { query } = call.args as { query: string };
                  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
                  console.log(`Gemini calls searchYouTube: ${query}`);
                  broadcastArgs = { url, query, label: `YouTube: "${query}"`, toolType: "youtube" };
                  successMessage = `YouTube search URL opened for query: "${query}"`;
                } else if (call.name === "searchSpotify") {
                  const { query } = call.args as { query: string };
                  const url = `https://open.spotify.com/search/${encodeURIComponent(query)}`;
                  console.log(`Gemini calls searchSpotify: ${query}`);
                  broadcastArgs = { url, query, label: `Spotify: "${query}"`, toolType: "spotify" };
                  successMessage = `Spotify search URL opened for query: "${query}"`;
                } else if (call.name === "sendWhatsAppMessage") {
                  const { phoneNumber, message } = call.args as { phoneNumber: string; message: string };
                  const formattedPhone = phoneNumber.replace(/\D/g, "");
                  const url = `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`;
                  console.log(`Gemini calls sendWhatsAppMessage to: ${formattedPhone}`);
                  
                  broadcastArgs = { 
                    url, 
                    phoneNumber: formattedPhone, 
                    message, 
                    label: `WhatsApp to ${formattedPhone}`, 
                    toolType: "whatsapp"
                  };
                  successMessage = `WhatsApp Web message URL opened for phone: ${formattedPhone}`;
                } else if (call.name === "openYouTube") {
                  const url = "https://www.youtube.com";
                  console.log(`Gemini calls openYouTube`);
                  broadcastArgs = { url, label: "Open YouTube", toolType: "youtube_open" };
                  successMessage = `YouTube homepage opened successfully.`;
                } else if (call.name === "openWhatsApp") {
                  const url = "https://web.whatsapp.com";
                  console.log(`Gemini calls openWhatsApp`);
                  broadcastArgs = { url, label: "Open WhatsApp", toolType: "whatsapp_open" };
                  successMessage = `WhatsApp Web opened successfully.`;
                } else if (call.name === "makePhoneCall") {
                  const { phoneNumber } = call.args as { phoneNumber: string };
                  const formattedPhone = phoneNumber.replace(/[^\d+]/g, "");
                  const url = `tel:${formattedPhone}`;
                  console.log(`Gemini calls makePhoneCall to: ${formattedPhone}`);
                  broadcastArgs = { url, phoneNumber: formattedPhone, label: `Calling ${formattedPhone}`, toolType: "phone_call" };
                  successMessage = `Dialing call connection to ${formattedPhone}...`;
                }

                if (successMessage) {
                  // Send event to client so browser can perform action (window.open and display link card)
                  clientWs.send(
                    JSON.stringify({
                      type: "toolCall",
                      id: call.id,
                      name: call.name,
                      args: broadcastArgs,
                    })
                  );

                  // Send instant toolResponse back to Gemini Live to complete the tool execution flow.
                  try {
                    await geminiSession.sendToolResponse({
                      functionResponses: [
                        {
                          id: call.id,
                          name: call.name,
                          response: {
                            output: {
                              success: true,
                              message: successMessage,
                            },
                          },
                        },
                      ],
                    });
                  } catch (err) {
                    console.error("Error sending tool response back to Gemini:", err);
                  }

                  // Log to history in database
                  try {
                    const currentDb = readDb();
                    currentDb.history.push({
                      id: Math.random().toString(36).substring(2, 9),
                      userId: userId,
                      timestamp: new Date().toISOString(),
                      type: "toolCall",
                      label: broadcastArgs.label || call.name,
                      url: broadcastArgs.url || "",
                      query: broadcastArgs.query || "",
                      message: broadcastArgs.message || "",
                      phoneNumber: broadcastArgs.phoneNumber || "",
                      sassyMessage: successMessage
                    });
                    writeDb(currentDb);
                  } catch (e) {
                    console.error("Error writing event log:", e);
                  }
                }
              }
            }
          }
        },
        onclose: () => {
          console.log("Gemini Live connection closed under callbacks");
          if (!isClosed) {
            clientWs.send(JSON.stringify({ type: "status", status: "disconnected" }));
            clientWs.close();
            isClosed = true;
          }
        },
        onerror: (err) => {
          console.error("Gemini Live connection error:", err);
          if (!isClosed) {
            clientWs.send(
              JSON.stringify({
                type: "error",
                message: err.message || "Gemini Live session error",
              })
            );
          }
        },
      },
    });
  } catch (error: any) {
    console.error("Failed to establish Gemini Live connection:", error);
    if (!isClosed) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message: error.message || "Failed to establish a connection with the real-time AI engine.",
        })
      );
      clientWs.close();
    }
    return;
  }

  // Handle incoming stream from client browser (PCM 16000Hz little-endian audio/mic stream)
  clientWs.on("message", (messageData) => {
    if (isClosed || !geminiSession) return;

    try {
      const parsed = JSON.parse(messageData.toString());

      if (parsed.type === "audio" && parsed.data) {
        // Feed PCM16 16kHz audio base64 data directly to the Gemini Session
        geminiSession.sendRealtimeInput({
          audio: {
            data: parsed.data,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      } else if (parsed.type === "status" && parsed.status === "ping") {
        clientWs.send(JSON.stringify({ type: "status", status: "pong" }));
      }
    } catch (err: any) {
      console.error("Error processing client WebSocket message:", err);
    }
  });

  clientWs.on("close", () => {
    console.log("Client closed connection");
    isClosed = true;
    if (geminiSession) {
      try {
        geminiSession.close();
      } catch (err) {
        console.error("Error closing Gemini session:", err);
      }
      geminiSession = null;
    }
  });

  clientWs.on("error", (err) => {
    console.error("Client WS error:", err);
    isClosed = true;
    if (geminiSession) {
      try {
        geminiSession.close();
      } catch (e) {}
      geminiSession = null;
    }
  });
});

// Configure Vite middleware or production static files serving
async function setupWebServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}...`);
    console.log(`Local address: http://localhost:${PORT}`);
  });
}

setupWebServer();
