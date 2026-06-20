import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Power,
  Volume2,
  VolumeX,
  ExternalLink,
  Sparkles,
  Heart,
  HelpCircle,
  X,
  AlertCircle,
  Search,
  Youtube,
  Music,
  MessageSquare,
  PhoneOutgoing,
  PhoneOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ConnectionStatus, VoiceState, ToolCallEvent } from "./types";

// Witty, sassy comments from ilma based on her active states
const IDLE_VIBES = [
  "Are you shy? Come on, say something! 😉",
  "Silence is golden, but my voice is matching your vibe much better. Say hi! 💕",
  "Waiting for you... Don't make a girl wait! 💅",
  "Well, say something! Or do you just want to admire my screen? 😘",
  "Testing your confidence? Speak up, handsome! 🎤",
  "Kishan made me smart, but you have to start the chat! 💖"
];

const CONNECTING_VIBES = [
  "Waking up... Brace yourself for my charm! 🌟",
  "Syncing my wit, sass, and neural pathways... ⚡",
  "Getting ready to listen. Hold on tight, darling! 💋"
];

const LISTENING_VIBES = [
  "Ooh, tell me everything! I'm all ears. 👂",
  "Whisper sweet nothings, or just ask a smart question. 💬",
  "Speak up, honey, I'm listening! 🥰",
  "Tell me what's on your mind. Don't worry, I don't bite... much. 💋"
];

const SPEAKING_VIBES = [
  "Listen closely, darling. This is pure wisdom. 💅",
  "Can't get enough of my sassy voice? Me neither! 😉",
  "Shhh... let a confident girl explain this. 😎",
  "Kishan Chaurasiya's finest creation is speaking. Pay attention! 😘"
];

const SASSY_WEBSITE_COMMENTS = [
  "Opening that link for you under label '$LABEL'. Don't look at anything weird while I'm watching! Web URL: $URL 😉",
  "There you go, sweetheart! Opened that for you. Check your tabs! label: $LABEL 😘",
  "Tada! Done. Focus back on me soon, okay? opening URL: $URL 💅",
  "Launching $LABEL. You owe me a coffee for this! ☕💋"
];

const SASSY_GOOGLE_COMMENTS = [
  "Googled '$QUERY' for you. Searching the web is easy, but talking to you is way more fun! 🔍😘",
  "There! Found some answers on Google for '$QUERY'. Let me know if you need any more of my brainpower! 💡💅",
  "Google search launched for '$QUERY'. Let's see what the web knows that I don't! 😉"
];

const SASSY_YOUTUBE_COMMENTS = [
  "Tuned in to YouTube for '$QUERY'. Go enjoy some cool videos, sweetie! 📺💋",
  "Searching YouTube for '$QUERY'. Found something good? Let me know! 🎵✨",
  "Launching YouTube Search for '$QUERY'. Prepare to be entertained! 😉"
];

const SASSY_SPOTIFY_COMMENTS = [
  "Dropping the beat on Spotify for '$QUERY'! Music is the language of love. 🎵🎧",
  "Spotify search initiated for '$QUERY'. Hope you find your jam! 🥰",
  "Spotify opened! Let's get those tunes playing for '$QUERY'. 💅🎙️"
];

const SASSY_WHATSAPP_COMMENTS = [
  "A message to $PHONE? Prepped your text: '$MESSAGE' on WhatsApp Web. 😉📱",
  "WhatsApp Web is ready to deliver your message: '$MESSAGE'. Go hit send, handsome! 💋",
  "Got your text ready: '$MESSAGE' to $PHONE. Check WhatsApp Web! ⚡💅"
];

const SASSY_YOUTUBE_OPEN_COMMENTS = [
  "Opening YouTube directly in a new window, sweetheart! Have fun surfing videos. 📺💋",
  "Poof! YouTube is opened! Ready to tune in to what matters to you? ✨🍿",
  "There you go, launching YouTube! Let's watch some amazing stuff! 😉🎬"
];

const SASSY_WHATSAPP_OPEN_COMMENTS = [
  "Aha, seeking connection? Opening WhatsApp Web right now for you! 📱💅",
  "WhatsApp Web is opening! Go make that connection, dear! 💋💬",
  "Opening WhatsApp Web, sweetheart. Go check your chats! ⚡✨"
];

const SASSY_CALL_COMMENTS = [
  "Outgoing connection to $PHONE established. Let's ring them up! 📞💋",
  "Siri/Alexa-mode ringing $PHONE... Make sure to give them your warmest hello! 😉🎙️",
  "Calling $PHONE now. Get ready to speak! 🥰📈"
];

export default function App() {
  // Connection state
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // App interface controls
  const [isMuted, setIsMuted] = useState(false);
  const [toolEvents, setToolEvents] = useState<ToolCallEvent[]>([]);
  const [activeMoodText, setActiveMoodText] = useState("");
  const [micVolume, setMicVolume] = useState(0); // scale 1-1.5 for sound-reactive orb
  const [speakerVolume, setSpeakerVolume] = useState(0); // scale 1-1.5 for speaker reaction

  // Auth and Profile States
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; photo?: string } | null>(() => {
    const saved = localStorage.getItem("ilma_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authStatusMessage, setAuthStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Profile Editor State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState("");
  const [profilePhotoInput, setProfilePhotoInput] = useState("");

  // Alexa/Siri Voice Call State
  const [activeCall, setActiveCall] = useState<{ phoneNumber: string; active: boolean; timer: number; name?: string } | null>(null);

  // Settings Modal & Creation Tools state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"image" | "video">("image");

  // In-app Creative Image Generator State
  const [imagePrompt, setImagePrompt] = useState("");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageGenLog, setImageGenLog] = useState<string[]>([]);

  // In-app Creative Video Generator State
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoDuration, setVideoDuration] = useState<5 | 10>(5);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedVideoPlaying, setGeneratedVideoPlaying] = useState(false);
  const [generatedVideoSeconds, setGeneratedVideoSeconds] = useState(0);
  const [videoPlaySpeed, setVideoPlaySpeed] = useState<number>(1);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);

  // History states
  const [historyEvents, setHistoryEvents] = useState<any[]>([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  // Manual text search & dynamic queries
  const [searchQuery, setSearchQuery] = useState("");
  const [lastSearchQuery, setLastSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<{ answer: string; sources: { title: string; uri: string }[] } | null>(null);

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResult(null);
    setLastSearchQuery(searchQuery.trim());

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery.trim(), userId: currentUser?.id || "" }),
      });
      const data = await response.json();
      if (data.success) {
        setSearchResult({
          answer: data.answer,
          sources: data.sources || [],
        });
        setSearchQuery("");
        // Reload conversation history logger
        fetchHistory();
      } else {
        alert(data.message || "An error occurred while seeking answers!");
      }
    } catch (err: any) {
      console.error("Search API error:", err);
      alert("Failed to inquire search engine. Please check connections!");
    } finally {
      setIsSearching(false);
    }
  };

  // Authentification and Logging operations
  const fetchHistory = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/history?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.success) {
        setHistoryEvents(data.history);
      }
    } catch (e) {
      console.error("Failed to load conversation history:", e);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authName) {
      setAuthStatusMessage({ type: "error", text: "Please fill out all registration fields!" });
      return;
    }

    setIsAuthLoading(true);
    setAuthStatusMessage(null);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: authName, email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setAuthStatusMessage({ type: "success", text: data.message });
        setAuthName("");
        setAuthMode("login");
      } else {
        setAuthStatusMessage({ type: "error", text: data.message || "Registration failed." });
      }
    } catch (err) {
      setAuthStatusMessage({ type: "error", text: "Trouble reaching authentication server." });
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthStatusMessage({ type: "error", text: "Email and password are required!" });
      return;
    }

    setIsAuthLoading(true);
    setAuthStatusMessage(null);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("ilma_user", JSON.stringify(data.user));
        setCurrentUser(data.user);
        setAuthStatusMessage({ type: "success", text: "Success!" });
        setProfileNameInput(data.user.name);
        setProfilePhotoInput(data.user.photo || "");
      } else {
        setAuthStatusMessage({ type: "error", text: data.message || "Invalid credentials." });
      }
    } catch (err) {
      setAuthStatusMessage({ type: "error", text: "Trouble connecting to authentication portal." });
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToolEvents([]); // Flush tool opened elements
    disconnect();
    localStorage.removeItem("ilma_user");
    setCurrentUser(null);
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
    setProfilePhotoInput("");
    setAuthStatusMessage(null);
    setIsEditingProfile(false);
    setShowHistoryDrawer(false);
    setShowSettingsModal(false);
  };

  const handleUpdateNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !profileNameInput.trim()) return;

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, name: profileNameInput, photo: profilePhotoInput }),
      });
      const data = await res.json();
      if (data.success) {
        const updated = { ...currentUser, name: profileNameInput.trim(), photo: profilePhotoInput };
        localStorage.setItem("ilma_user", JSON.stringify(updated));
        setCurrentUser(updated);
        setIsEditingProfile(false);
        
        // Reconnect so that the server prompt changes immediately
        if (status === "connected") {
          alert(`Nickname updated to "${profileNameInput.trim()}"! Restarting connection to ilma so she greets you with your new name.`);
          connect();
        } else {
          alert(`Nickname updated to "${profileNameInput.trim()}" successfully!`);
        }
      } else {
        alert(data.message || "Failed to update profile name.");
      }
    } catch (err) {
      alert("Error contacting server profiles database.");
    }
  };

  const handleClearHistory = async () => {
    if (!currentUser) return;
    const accept = window.confirm("Are you sure you want to completely clear your chat and tools action log?");
    if (!accept) return;

    try {
      const res = await fetch("/api/history/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success) {
        setHistoryEvents([]);
      }
    } catch (err) {
      console.error("Failed to clear history log:", err);
    }
  };

  // Handler to generate creative images utilizing mock nodes and curated Unsplash queries
  const handleGenerateCreativeImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    setGeneratedImageUrl(null);
    setImageGenLog(["[1] Handshaking with ilma neural core..."]);
    
    setTimeout(() => {
      setImageGenLog((p) => [...p, "[2] Parsing prompt semantics and mood indicators..."]);
    }, 800);
    setTimeout(() => {
      setImageGenLog((p) => [...p, "[3] Initiating upscale denoising matrix passes..."]);
    }, 1600);
    setTimeout(() => {
      setImageGenLog((p) => [...p, "[4] Resolving photographic contrast balance..."]);
    }, 2400);

    setTimeout(() => {
      const q = imagePrompt.trim().toLowerCase();
      let curatedUrl = "";
      
      if (q.includes("dog") || q.includes("puppy") || q.includes("doggy") || q.includes("kutta")) {
        curatedUrl = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("golden retriever")) {
        curatedUrl = "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("cat") || q.includes("billi") || q.includes("kitten") || q.includes("kitty")) {
        curatedUrl = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("bird") || q.includes("fly") || q.includes("chidiya")) {
        curatedUrl = "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("nature") || q.includes("forest") || q.includes("tree")) {
        curatedUrl = "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("space") || q.includes("sky") || q.includes("galaxy") || q.includes("star")) {
        curatedUrl = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("cyberpunk") || q.includes("neon")) {
        curatedUrl = "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("anime")) {
        curatedUrl = "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("mountain")) {
        curatedUrl = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("ocean") || q.includes("sea") || q.includes("beach")) {
        curatedUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("sunset") || q.includes("sunrise")) {
        curatedUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("tiger")) {
        curatedUrl = "https://images.unsplash.com/photo-1504826260979-242151ee45b7?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("lion")) {
        curatedUrl = "https://images.unsplash.com/photo-1614027164847-1b2809eb7b9b?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("flower") || q.includes("rose")) {
        curatedUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("coffee") || q.includes("tea")) {
        curatedUrl = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("code") || q.includes("coding") || q.includes("program")) {
        curatedUrl = "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("pizza") || q.includes("burger") || q.includes("food")) {
        curatedUrl = "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800";
      } else if (q.includes("robot") || q.includes("ai") || q.includes("technology")) {
        curatedUrl = "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800";
      } else {
        curatedUrl = `https://loremflickr.com/800/600/${encodeURIComponent(q.replace(/\s+/g, ','))}`;
      }

      setGeneratedImageUrl(curatedUrl);
      setIsGeneratingImage(false);
      setImageGenLog((p) => [...p, "[✓] Creation successful! Creative image rendering completed."]);
    }, 3200);
  };

  // Handler to render simulated video on procedural canvas
  const handleGenerateCreativeVideo = () => {
    if (!videoPrompt.trim()) return;
    setIsGeneratingVideo(true);
    setGeneratedVideoPlaying(false);
    setGeneratedVideoSeconds(0);
    setRecordedVideoUrl(null);
    setIsRecordingVideo(false);
    videoTimeRef.current = 0;

    setTimeout(() => {
      setIsGeneratingVideo(false);
      setGeneratedVideoPlaying(true);
    }, 2500);
  };

  // Audio elements references (Web Audio API)
  const inputAudioCtx = useRef<AudioContext | null>(null);
  const outputAudioCtx = useRef<AudioContext | null>(null);
  const micStream = useRef<MediaStream | null>(null);
  const processorNode = useRef<ScriptProcessorNode | null>(null);
  const webSocket = useRef<WebSocket | null>(null);

  // Synchronization for gapless playback
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Periodic visual mood swapper
  useEffect(() => {
    let list: string[] = [];
    if (status === "connecting") {
      list = CONNECTING_VIBES;
    } else if (status === "connected") {
      if (voiceState === "listening") {
        list = LISTENING_VIBES;
      } else if (voiceState === "speaking") {
        list = SPEAKING_VIBES;
      } else {
        list = IDLE_VIBES;
      }
    } else {
      list = [
        "ilma is asleep. Wake her up with the central Power Orb! 💖",
        "Created with love and style by Kishan Chaurasiya. ✨"
      ];
    }

    // Set first vibe
    setActiveMoodText(list[Math.floor(Math.random() * list.length)]);

    const interval = setInterval(() => {
      setActiveMoodText(list[Math.floor(Math.random() * list.length)]);
    }, 8000);

    return () => clearInterval(interval);
  }, [status, voiceState]);

  // Call timer interval state updater
  useEffect(() => {
    let interval: any = null;
    if (activeCall?.active) {
      interval = setInterval(() => {
        setActiveCall((prev) => prev ? { ...prev, timer: prev.timer + 1 } : null);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeCall?.active]);

  // Procedural AI Video canvas rendering loop
  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const videoTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!generatedVideoPlaying) {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      return;
    }

    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stars: any[] = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: (Math.random() - 0.5) * canvas.width,
        y: (Math.random() - 0.5) * canvas.height,
        z: Math.random() * canvas.width,
        color: i % 2 === 0 ? "#ec4899" : "#6366f1"
      });
    }

    // MediaRecorder canvas streaming recording logic
    let mediaRecorder: MediaRecorder | null = null;
    let chunks: Blob[] = [];

    if (canvas && typeof (canvas as any).captureStream === "function") {
      try {
        const stream = (canvas as any).captureStream(30); // 30 FPS stream acquisition
        mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        setIsRecordingVideo(true);

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunks.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          if (chunks.length > 0) {
            const blob = new Blob(chunks, { type: "video/webm" });
            const url = URL.createObjectURL(blob);
            setRecordedVideoUrl(url);
          }
          setIsRecordingVideo(false);
        };

        mediaRecorder.start();
      } catch (err) {
        console.warn("Failed to initialize MediaRecorder capture stream:", err);
        setIsRecordingVideo(false);
      }
    }

    const stopTimer = setTimeout(() => {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }
    }, videoDuration * 1000);

    let lastSeconds = -1;

    const render = () => {
      if (!canvas || !ctx) return;

      // Advance time with Speed factor
      videoTimeRef.current += (16.67 * videoPlaySpeed) / 1000;
      
      // Update timer state
      const currentSeconds = Math.floor(videoTimeRef.current) % videoDuration;
      if (currentSeconds !== lastSeconds) {
        lastSeconds = currentSeconds;
        setGeneratedVideoSeconds(currentSeconds);
      }

      const promptLower = (videoPrompt || "").toLowerCase();

      if (promptLower.includes("dog") || promptLower.includes("puppy") || promptLower.includes("doggy") || promptLower.includes("kutta")) {
        // --- 🐕 DOG ANIMATION RENDER ---
        const t = videoTimeRef.current;
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#1c1917");
        bgGrad.addColorStop(1, "#0c0a09");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Ground/Rug
        ctx.fillStyle = "#78350f";
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height - 30, 120, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        const bounce = Math.abs(Math.sin(t * 5)) * 12;
        const wag = Math.sin(t * 15) * 0.4;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2 + 10 - bounce;

        // Tail
        ctx.save();
        ctx.translate(cx - 30, cy + 10);
        ctx.rotate(wag - 0.5);
        ctx.fillStyle = "#f59e0b"; // golden doggy color
        ctx.beginPath();
        ctx.ellipse(-10, -5, 15, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Hind Legs
        ctx.fillStyle = "#d97706";
        ctx.beginPath();
        ctx.ellipse(cx - 15, cy + 25, 6, 12, 0.2, 0, Math.PI * 2);
        ctx.ellipse(cx + 15, cy + 25, 6, 12, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.ellipse(cx, cy + 10, 32, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Front Legs running/walking
        ctx.fillStyle = "#fbbf24";
        const legSwing = Math.sin(t * 8) * 12;
        ctx.beginPath();
        ctx.ellipse(cx - 10 + legSwing, cy + 28, 5, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 12 - legSwing, cy + 28, 5, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(cx + 22, cy - 8, 18, 0, Math.PI * 2);
        ctx.fill();

        // Cute floppy Ear
        ctx.save();
        ctx.translate(cx + 14, cy - 14);
        ctx.rotate(Math.sin(t * 6) * 0.2 + 0.3);
        ctx.fillStyle = "#b45309";
        ctx.beginPath();
        ctx.ellipse(0, 10, 7, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Snout
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.ellipse(cx + 34, cy - 6, 8, 6, 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Nose
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(cx + 40, cy - 8, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(cx + 25, cy - 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // Eye Highlight
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx + 26, cy - 13, 1, 0, Math.PI * 2);
        ctx.fill();

        // Collar
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx + 20, cy + 2, 10, 0, Math.PI * 0.5);
        ctx.stroke();

        // Tag
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.arc(cx + 26, cy + 10, 3, 0, Math.PI * 2);
        ctx.fill();

      } else if (promptLower.includes("cat") || promptLower.includes("kitten") || promptLower.includes("kitty") || promptLower.includes("billi")) {
        // --- 🐈 CAT ANIMATION RENDER ---
        const t = videoTimeRef.current;
        const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGrad.addColorStop(0, "#111827");
        bgGrad.addColorStop(1, "#030712");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2 + 15;

        // Draw a cozy kitten sleeping or playing
        const breathing = Math.sin(t * 3) * 2;
        const tailSwing = Math.sin(t * 4) * 0.3;

        // Tail
        ctx.save();
        ctx.translate(cx - 24, cy + 10);
        ctx.rotate(tailSwing - 0.4);
        ctx.strokeStyle = "#94a3b8"; // silver cat
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-15, -10, -10, -25);
        ctx.stroke();
        ctx.restore();

        // Body
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.ellipse(cx, cy + 8, 30, 20 + breathing * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.arc(cx + 20, cy - 8, 15, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        ctx.fillStyle = "#94a3b8";
        // Left Ear
        ctx.beginPath();
        ctx.moveTo(cx + 10, cy - 18);
        ctx.lineTo(cx + 8, cy - 28);
        ctx.lineTo(cx + 18, cy - 20);
        ctx.fill();
        // Right Ear
        ctx.beginPath();
        ctx.moveTo(cx + 22, cy - 22);
        ctx.lineTo(cx + 28, cy - 30);
        ctx.lineTo(cx + 28, cy - 18);
        ctx.fill();

        // Eyes (blinking pattern)
        const isBlinking = Math.floor(t * 0.8) % 3 === 0;
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.5;
        if (isBlinking) {
          // Closed happy curves
          ctx.beginPath();
          ctx.arc(cx + 17, cy - 8, 2.5, 0, Math.PI, true);
          ctx.arc(cx + 25, cy - 8, 2.5, 0, Math.PI, true);
          ctx.stroke();
        } else {
          // Open bright cyan cat eyes
          ctx.fillStyle = "#22d3ee";
          ctx.beginPath();
          ctx.arc(cx + 17, cy - 9, 3, 0, Math.PI * 2);
          ctx.arc(cx + 25, cy - 9, 3, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = "#0f172a"; // slits pupils
          ctx.fillRect(cx + 16.5, cy - 11, 1, 4);
          ctx.fillRect(cx + 24.5, cy - 11, 1, 4);
        }

        // Cute mini nose
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.moveTo(cx + 21, cy - 5);
        ctx.lineTo(cx + 21, cy - 5);
        ctx.lineTo(cx + 20, cy - 4);
        ctx.lineTo(cx + 22, cy - 4);
        ctx.fill();

        // Whisker lines
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + 28, cy - 5); ctx.lineTo(cx + 38, cy - 6);
        ctx.moveTo(cx + 28, cy - 4); ctx.lineTo(cx + 37, cy - 3);
        ctx.moveTo(cx + 12, cy - 5); ctx.lineTo(cx + 2, cy - 6);
        ctx.moveTo(cx + 12, cy - 4); ctx.lineTo(cx + 3, cy - 3);
        ctx.stroke();

        // Yarn Ball toy
        const yarnX = cx + 55 + Math.sin(t * 5) * 10;
        const yarnY = cy + 12;
        ctx.fillStyle = "#ec4899";
        ctx.beginPath();
        ctx.arc(yarnX, yarnY, 10, 0, Math.PI*2);
        ctx.fill();
        // Yarn thread
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(yarnX, yarnY);
        ctx.bezierCurveTo(yarnX - 15, yarnY + 12, cx + 5, cy + 15, cx + 15, cy + 12);
        ctx.stroke();

      } else if (promptLower.includes("bird") || promptLower.includes("fly") || promptLower.includes("sky") || promptLower.includes("chidiya") || promptLower.includes("nature")) {
        // --- 🐦 BIRD ANIMATION RENDER ---
        const t = videoTimeRef.current;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0, "#38bdf8");
        skyGrad.addColorStop(1, "#bae6fd");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Animated scrolling clouds
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        for (let i = 0; i < 3; i++) {
          const cloudX = ((t * 20 + i * 150) % (canvas.width + 100)) - 50;
          const cloudY = 40 + i * 20;
          ctx.beginPath();
          ctx.arc(cloudX, cloudY, 15, 0, Math.PI * 2);
          ctx.arc(cloudX + 10, cloudY - 5, 20, 0, Math.PI * 2);
          ctx.arc(cloudX + 25, cloudY, 15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated Bird wings flapping
        const cx = canvas.width / 2 - 20;
        const cy = canvas.height / 2 + Math.sin(t * 4) * 15;
        const flap = Math.sin(t * 12);

        // Tail feathers
        ctx.fillStyle = "#1e3a8a";
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy);
        ctx.lineTo(cx - 32, cy - 8 + flap * 3);
        ctx.lineTo(cx - 32, cy + 8 - flap * 3);
        ctx.closePath();
        ctx.fill();

        // Bird Body
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 22, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wings
        ctx.fillStyle = "#3b82f6";
        ctx.beginPath();
        ctx.ellipse(cx - 2, cy - 5, 10, 25 * flap, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Head & Beak
        ctx.fillStyle = "#1e3a8a";
        ctx.beginPath();
        ctx.arc(cx + 18, cy - 4, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f59e0b"; // golden beak
        ctx.beginPath();
        ctx.moveTo(cx + 23, cy - 6);
        ctx.lineTo(cx + 31, cy - 4);
        ctx.lineTo(cx + 24, cy - 1);
        ctx.closePath();
        ctx.fill();

      } else if (promptLower.includes("space") || promptLower.includes("galaxy") || promptLower.includes("star") || promptLower.includes("astronaut")) {
        // --- 🚀 SPACE THEME ---
        ctx.fillStyle = "#09090b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        for (let i = 0; i < stars.length; i++) {
          let s = stars[i];
          s.z -= 4 * videoPlaySpeed;
          if (s.z <= 0) {
            s.z = canvas.width;
            s.x = (Math.random() - 0.5) * canvas.width;
            s.y = (Math.random() - 0.5) * canvas.height;
          }
          const k = 120 / s.z;
          const px = s.x * k;
          const py = s.y * k;
          const size = Math.max(1, (1.5 - s.z / canvas.width) * 5);
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
        }
        ctx.restore();

      } else if (promptLower.includes("wave") || promptLower.includes("neon") || promptLower.includes("retro") || promptLower.includes("highway")) {
        // --- ☀️ CYBERPUNK / RETROWAVE ---
        const t = videoTimeRef.current;
        ctx.fillStyle = "#09090b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw Sun
        const grad = ctx.createLinearGradient(0, 50, 0, 180);
        grad.addColorStop(0, "#f43f5e");
        grad.addColorStop(1, "#eab308");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, 120, 50, Math.PI, 0);
        ctx.fill();

        // Cyber Grid Lines
        ctx.strokeStyle = "#db2777";
        ctx.lineWidth = 1.5;
        const gridYStart = 120;
        for (let i = 0; i < 9; i++) {
          const y = gridYStart + Math.pow(i / 8, 2) * (canvas.height - gridYStart);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
        const perspectiveX = canvas.width / 2;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(perspectiveX, gridYStart);
          ctx.lineTo(perspectiveX + i * 45, canvas.height);
          ctx.stroke();
        }
        // Horizon Glow
        ctx.fillStyle = "rgba(236,72,153,0.1)";
        ctx.fillRect(0, gridYStart, canvas.width, canvas.height - gridYStart);

      } else if (promptLower.includes("fluid") || promptLower.includes("swirl") || promptLower.includes("trippy") || promptLower.includes("color")) {
        // --- 🌀 PLASMA FLUID SLOW ---
        const t = videoTimeRef.current * 1.5;
        for (let x = 0; x < canvas.width; x += 4) {
          for (let y = 0; y < canvas.height; y += 4) {
            const cx = x - canvas.width / 2;
            const cy = y - canvas.height / 2;
            const dist = Math.sqrt(cx * cx + cy * cy) * 0.05;
            const angle = Math.atan2(cy, cx);
            const value = Math.sin(dist - t + Math.sin(angle * 5 + t));
            const r = Math.floor((Math.sin(value) + 1) * 127);
            const g = Math.floor((Math.cos(value * 1.5) + 1) * 127);
            const b = Math.floor((Math.sin(value * 2 + Math.PI/2) + 1) * 127);
            
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillRect(x, y, 4, 4);
          }
        }

      } else {
        // --- 🔮 DYNAMIC CUSTOM TEXT REVOLVER FOR OTHER TERMS ---
        const t = videoTimeRef.current;
        ctx.fillStyle = "#0c0a09";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // draw cute pulsing neural web circles
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const pulse = Math.sin(t * 4) * 0.12 + 1.0;

        // Draw dynamic search glow
        const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130 * pulse);
        radGrad.addColorStop(0, "rgba(99,102,241,0.22)");
        radGrad.addColorStop(0.5, "rgba(236,72,153,0.08)");
        radGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 140, 0, Math.PI * 2);
        ctx.fill();

        // Dynamic revolving ring
        ctx.strokeStyle = "rgba(217,70,239,0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 45 * pulse, t, t + Math.PI * 1.5);
        ctx.stroke();

        ctx.strokeStyle = "rgba(6,182,212,0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 65 / pulse, -t * 0.8, -t * 0.8 + Math.PI * 1.2);
        ctx.stroke();

        // Write beautiful dynamic title in centered typography inside the viewport
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(videoPrompt.toUpperCase(), cx, cy - 25);

        ctx.font = "italic 9px monospace";
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.fillText("SIMULATED HIGH RES COMPILATION", cx, cy + 32);
      }

      // Add overlay timer status info on video corner
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(10, 10, 75, 20);
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "left";
      const minText = `00:${currentSeconds.toString().padStart(2, "0")}`;
      const totalText = `/ 00:${videoDuration.toString().padStart(2, "0")}`;
      ctx.fillText(`${minText} ${totalText}`, 15, 23);

      // Add recording dot
      ctx.fillStyle = isRecordingVideo ? "#ef4444" : "#10b981";
      ctx.beginPath();
      ctx.arc(105, 20, 3.5, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 8px monospace";
      ctx.fillText(isRecordingVideo ? "REC ACTIVE" : "RENDER COMPLETE", 114, 23);

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    animationFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      clearTimeout(stopTimer);
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try {
          mediaRecorder.stop();
        } catch (e) {}
      }
    };
  }, [generatedVideoPlaying, videoPrompt, videoDuration, videoPlaySpeed]);

  // Audio utility helper: downsamples Float32 stream to 16kHz
  function downsample(buffer: Float32Array, inputRate: number, outputRate = 16000): Float32Array {
    if (inputRate === outputRate) return buffer;
    if (inputRate < outputRate) return buffer;
    const ratio = inputRate / outputRate;
    const newLength = Math.round(buffer.length / ratio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  // Float32 Float Array to 16-bit PCM little-endian buffer converter
  function float32ToInt16PCM(float32: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32.length; i++) {
      let s = Math.max(-1, Math.min(1, float32[i]));
      const intSample = s < 0 ? s * 0x8000 : s * 0x7fff;
      view.setInt16(i * 2, intSample, true); // true for little endian
    }
    return buffer;
  }

  // ArrayBuffer to Base64 encoder helper
  function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  // Decode Base64 24kHz PCM back into Float32 array
  function base64ToFloat32PCM(base64: string): Float32Array {
    const binary = window.atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const numSamples = len / 2;
    const view = new DataView(bytes.buffer);
    const float32 = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
      const sample = view.getInt16(i * 2, true);
      float32[i] = sample / 32768.0;
    }
    return float32;
  }

  // Set up microphone capture & pipe base64 audio over WebSocket
  async function startAudioCapture(ws: WebSocket) {
    try {
      // 1. Fetch user stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStream.current = stream;

      // 2. Initialize input AudioContext
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000, // Forces the browser to downsample the stream dynamically!
      });
      inputAudioCtx.current = inputCtx;

      const source = inputCtx.createMediaStreamSource(stream);

      // 3. Script processor node to handle buffer chunks
      const processor = inputCtx.createScriptProcessor(2048, 1, 1);
      processorNode.current = processor;

      source.connect(processor);
      processor.connect(inputCtx.destination);

      processor.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN) return;

        // Extract raw float32 channel data
        const inputData = e.inputBuffer.getChannelData(0);

        // Compute local mic volume RMS
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / inputData.length);
        // Reactive scale multiplier: maps 0-0.2 volume to 1 - 1.4 scale factor
        setMicVolume(1 + Math.min(0.4, rms * 2));

        // Downsample (just in case browser overrode sampleRate) and send Int16 PCM
        const samples16khz = downsample(inputData, inputCtx.sampleRate, 16000);
        const pcmBuffer = float32ToInt16PCM(samples16khz);
        const base64Audio = arrayBufferToBase64(pcmBuffer);

        // Pipe audio packet over WebSocket
        ws.send(JSON.stringify({ type: "audio", data: base64Audio }));
      };

      setVoiceState("listening");
    } catch (err: any) {
      console.error("Failed to start mic capture:", err);
      setErrorMessage("Could not access your microphone. Make sure you gave permissions!");
      setStatus("error");
    }
  }

  // Playback audio buffer chunk at 24kHz with gapless coordination
  function playAudioChunk(base64Data: string) {
    if (isMuted) return;

    try {
      if (!outputAudioCtx.current) {
        outputAudioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000, // Gemini Output sampleRate is strictly 24kHz
        });
      }

      const outCtx = outputAudioCtx.current;
      if (outCtx.state === "suspended") {
        outCtx.resume();
      }

      // Convert Int16 PCM base64 back to Float32 array
      const float32Samples = base64ToFloat32PCM(base64Data);

      // Compute speaker volume for reactive speaking scale animation
      let sum = 0;
      for (let i = 0; i < float32Samples.length; i++) {
        sum += float32Samples[i] * float32Samples[i];
      }
      const rms = Math.sqrt(sum / float32Samples.length);
      setSpeakerVolume(1 + Math.min(0.5, rms * 2.5));

      // Build outCtx audio buffer
      const audioBuffer = outCtx.createBuffer(1, float32Samples.length, 24000);
      audioBuffer.getChannelData(0).set(float32Samples);

      const source = outCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outCtx.destination);

      // Store source in array for interruption capabilities
      activeSourcesRef.current.push(source);

      source.onended = () => {
        // Clear references
        activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setVoiceState("idle");
          setSpeakerVolume(0);
        }
      };

      // Playback gapless alignment sync (Audio Sync Rule in SKILL.md)
      const now = outCtx.currentTime;
      const startTime = Math.max(now, nextStartTimeRef.current);
      source.start(startTime);
      nextStartTimeRef.current = startTime + audioBuffer.duration;

      // Update voiceState to speaking
      setVoiceState("speaking");
    } catch (err) {
      console.error("Audio playback error:", err);
    }
  }

  // Clear current audio play queue instantly in case of interruption
  function handleInterruption() {
    console.log("Interruption requested: flushing audio playback queue instantly.");
    setVoiceState("idle");
    setSpeakerVolume(0);

    // Stop and flush all audio source nodes
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch (err) {}
    });
    activeSourcesRef.current = [];

    // Reset scheduled alignment to now
    if (outputAudioCtx.current) {
      nextStartTimeRef.current = outputAudioCtx.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }

  // Clean disconnect
  function disconnect() {
    setStatus("disconnected");
    setVoiceState("idle");
    setMicVolume(0);
    setSpeakerVolume(0);

    // Shut down WebSocket
    if (webSocket.current) {
      try {
        webSocket.current.close();
      } catch (e) {}
      webSocket.current = null;
    }

    // Shut down mic stream
    if (micStream.current) {
      micStream.current.getTracks().forEach((track) => track.stop());
      micStream.current = null;
    }

    // Shut down input capture
    if (processorNode.current) {
      try {
        processorNode.current.disconnect();
      } catch (e) {}
      processorNode.current = null;
    }

    if (inputAudioCtx.current) {
      try {
        inputAudioCtx.current.close();
      } catch (e) {}
      inputAudioCtx.current = null;
    }

    // Flush speaker
    handleInterruption();
    if (outputAudioCtx.current) {
      try {
        outputAudioCtx.current.close();
      } catch (e) {}
      outputAudioCtx.current = null;
    }
  }

  // Establish full websocket connection with backend bridge
  async function connect() {
    disconnect();
    setErrorMessage(null);
    setStatus("connecting");

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/live-api?userId=${currentUser?.id || ""}`;

    console.log(`Connecting to ilma WebSocket bridge at ${wsUrl}`);

    try {
      const ws = new WebSocket(wsUrl);
      webSocket.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connection established");
        // We will start mic capture once Gemini Live notifies us it's ready.
        fetchHistory(); // Also reload log history instantly on wake up
      };

      ws.onmessage = async (event) => {
        const msg = JSON.parse(event.data);

        // A. Handle Status Updates
        if (msg.type === "status") {
          if (msg.status === "connected") {
            setStatus("connected");
            // Ready, start capturing mic
            await startAudioCapture(ws);
          } else if (msg.status === "disconnected") {
            disconnect();
          }
        }

        // B. Handle Streamed Audio Packets
        else if (msg.type === "audio") {
          playAudioChunk(msg.data);
        }

        // C. Handle Instant Interruption Requests
        else if (msg.type === "interrupted") {
          handleInterruption();
        }

        // D. Handle Tool Call (Actions matching browser search, YT, Spotify, WhatsApp or custom sites)
        else if (msg.type === "toolCall") {
          const { url, label, query, message, phoneNumber, toolType } = msg.args;

          // Attempt to open URL in browser (may be blocked by browser iframe controls, hence the UI link card is always available)
          try {
            window.open(url, "_blank");
          } catch (e) {
            console.error("Window open blocked or failed/prevented by iframe sandbox restriction:", e);
          }

          // Pick the correct sassy comment list and parse replacements
          let comment = "";
          if (toolType === "google" || msg.name === "searchGoogle") {
            const template = SASSY_GOOGLE_COMMENTS[Math.floor(Math.random() * SASSY_GOOGLE_COMMENTS.length)];
            comment = template.replace(/\$QUERY/g, query || "your query");
          } else if (toolType === "youtube" || msg.name === "searchYouTube") {
            const template = SASSY_YOUTUBE_COMMENTS[Math.floor(Math.random() * SASSY_YOUTUBE_COMMENTS.length)];
            comment = template.replace(/\$QUERY/g, query || "your video topic");
          } else if (toolType === "spotify" || msg.name === "searchSpotify") {
            const template = SASSY_SPOTIFY_COMMENTS[Math.floor(Math.random() * SASSY_SPOTIFY_COMMENTS.length)];
            comment = template.replace(/\$QUERY/g, query || "your music");
          } else if (toolType === "whatsapp" || msg.name === "sendWhatsAppMessage") {
            const template = SASSY_WHATSAPP_COMMENTS[Math.floor(Math.random() * SASSY_WHATSAPP_COMMENTS.length)];
            comment = template
              .replace(/\$MESSAGE/g, message || "hello")
              .replace(/\$PHONE/g, phoneNumber || "the number");
          } else if (toolType === "youtube_open" || msg.name === "openYouTube") {
            const template = SASSY_YOUTUBE_OPEN_COMMENTS[Math.floor(Math.random() * SASSY_YOUTUBE_OPEN_COMMENTS.length)];
            comment = template;
          } else if (toolType === "whatsapp_open" || msg.name === "openWhatsApp") {
            const template = SASSY_WHATSAPP_OPEN_COMMENTS[Math.floor(Math.random() * SASSY_WHATSAPP_OPEN_COMMENTS.length)];
            comment = template;
          } else if (toolType === "phone_call" || msg.name === "makePhoneCall") {
            const template = SASSY_CALL_COMMENTS[Math.floor(Math.random() * SASSY_CALL_COMMENTS.length)];
            comment = template.replace(/\$PHONE/g, phoneNumber || "Unknown");
            setActiveCall({
              phoneNumber: phoneNumber || "Unknown Number",
              active: true,
              timer: 0,
            });
          } else {
            const template = SASSY_WEBSITE_COMMENTS[Math.floor(Math.random() * SASSY_WEBSITE_COMMENTS.length)];
            comment = template.replace(/\$URL/g, url).replace(/\$LABEL/g, label);
          }

          const newEvent: ToolCallEvent = {
            id: msg.id || Math.random().toString(),
            url,
            label,
            timestamp: new Date(),
            sassyMessage: comment,
          };

          setToolEvents((prev) => [newEvent, ...prev.slice(0, 9)]);
          fetchHistory(); // Reload history on brand-new tool actions completes
        }

        // E. Handle Operational Errors
        else if (msg.type === "error") {
          console.error("Server API error received:", msg.message);
          setErrorMessage(msg.message || "An error occurred with real-time AI session.");
          disconnect();
          setStatus("error");
        }
      };

      ws.onclose = (event) => {
        console.log("WebSocket closed", event);
        if (status !== "error") {
          disconnect();
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        setErrorMessage("Could not connect to backend real-time server bridge.");
        disconnect();
        setStatus("error");
      };
    } catch (err: any) {
      console.error("Link capture error:", err);
      setErrorMessage("Failed to build connection.");
      disconnect();
      setStatus("error");
    }
  }

  // Handle master power click toggling
  const handleToggleClick = () => {
    if (status === "disconnected" || status === "error") {
      connect();
    } else {
      disconnect();
    }
  };

  // Determine current active visual state colors/styles
  const getOrbStateStyles = () => {
    switch (status) {
      case "connecting":
        return {
          bg: "bg-gradient-to-br from-amber-500 to-yellow-600 p-[2px] shadow-[0_0_50px_rgba(245,158,11,0.4)]",
          glowColor: "rgba(245, 158, 11, 0.4)",
          text: "text-amber-400",
          statusLabel: "Connecting...",
        };
      case "connected":
        if (voiceState === "speaking") {
          return {
            bg: "bg-gradient-to-br from-pink-500 to-fuchsia-600 p-[2px] shadow-[0_0_60px_rgba(217,70,239,0.55)]",
            glowColor: "rgba(217, 70, 239, 0.5)",
            text: "text-fuchsia-400",
            statusLabel: "Speaking",
          };
        } else if (voiceState === "listening") {
          return {
            bg: "bg-gradient-to-br from-cyan-400 to-indigo-600 p-[2px] shadow-[0_0_60px_rgba(6,182,212,0.55)]",
            glowColor: "rgba(6, 182, 212, 0.45)",
            text: "text-cyan-400",
            statusLabel: "Listening",
          };
        } else {
          // Idle state Connected
          return {
            bg: "bg-gradient-to-br from-fuchsia-600 to-indigo-700 p-[2px] shadow-[0_0_50px_rgba(192,38,211,0.35)]",
            glowColor: "rgba(16, 185, 129, 0.3)",
            text: "text-indigo-400",
            statusLabel: "Ready",
          };
        }
      case "error":
        return {
          bg: "bg-gradient-to-br from-red-500 to-rose-700 p-[2px] shadow-[0_0_40px_rgba(239,68,68,0.45)]",
          glowColor: "rgba(239, 68, 68, 0.4)",
          text: "text-red-400",
          statusLabel: "Error",
        };
      case "disconnected":
      default:
        return {
          bg: "bg-gradient-to-br from-fuchsia-600/60 to-indigo-700/60 p-[2px] shadow-[0_0_35px_rgba(99,102,241,0.15)]",
          glowColor: "rgba(99, 102, 241, 0.1)",
          text: "text-zinc-500",
          statusLabel: "Offline",
        };
    }
  };

  const currentStyles = getOrbStateStyles();

  // Dynamic sound reactivity scale multiplier
  const dynamicOrbScale =
    voiceState === "speaking"
      ? speakerVolume
      : voiceState === "listening"
      ? micVolume
      : 1;

  if (!currentUser) {
    return (
      <div className="relative min-h-screen bg-[#020205] font-sans text-white overflow-x-hidden selection:bg-fuchsia-500/30 flex flex-col justify-between p-5">
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-fuchsia-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
        <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>

        <div className="flex-1 flex flex-col justify-center items-center w-full max-w-sm mx-auto my-auto z-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 mb-2 p-1 px-3 bg-zinc-900/80 border border-zinc-800 rounded-full">
              <div className="w-2.5 h-2.5 bg-fuchsia-500 rounded-full shadow-[0_0_10px_#d946ef] animate-pulse"></div>
              <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-zinc-400">ilma AI Portal</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tighter uppercase italic bg-gradient-to-r from-white via-zinc-200 to-fuchsia-400 bg-clip-text text-transparent">
              ilma AI
            </h1>
            <p className="text-zinc-400 text-xs mt-1 uppercase tracking-wider font-semibold">
              Voice Assistant, Web Search, Actions Engine
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full p-6 bg-zinc-900/40 rounded-3xl border border-zinc-800/80 backdrop-blur-xl shadow-2xl relative overflow-hidden"
          >
            {/* Ambient Border Glow inside card */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-fuchsia-500/10 rounded-full blur-2xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex border-b border-zinc-800/80 pb-4 mb-6 justify-around">
              <button
                id="tab-login"
                onClick={() => {
                  setAuthMode("login");
                  setAuthStatusMessage(null);
                }}
                className={`text-sm font-bold uppercase tracking-wider pb-1.5 transition-all cursor-pointer ${
                  authMode === "login"
                    ? "border-b-2 border-fuchsia-500 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Sign In
              </button>
              <button
                id="tab-register"
                onClick={() => {
                  setAuthMode("register");
                  setAuthStatusMessage(null);
                }}
                className={`text-sm font-bold uppercase tracking-wider pb-1.5 transition-all cursor-pointer ${
                  authMode === "register"
                    ? "border-b-2 border-fuchsia-500 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Register
              </button>
            </div>

            {authStatusMessage && (
              <div
                className={`p-3 rounded-xl border mb-6 text-xs flex items-center gap-2 ${
                  authStatusMessage.type === "success"
                    ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                    : "bg-red-950/20 border-red-500/30 text-red-300"
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="font-semibold">{authStatusMessage.text}</p>
              </div>
            )}

            <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4">
              {authMode === "register" && (
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold">
                    Your Charming Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    placeholder="e.g. Kishan"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-fuchsia-500/60 transition-colors"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  placeholder="e.g. kishan@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-fuchsia-500/60 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-pass" className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block font-semibold">
                  Password
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-fuchsia-500/60 transition-colors"
                />
              </div>

              <button
                id="submit-auth"
                type="submit"
                disabled={isAuthLoading}
                className="w-full py-3 mt-4 bg-gradient-to-r from-fuchsia-500 to-indigo-600 hover:from-fuchsia-600 hover:to-indigo-700 text-white rounded-xl font-bold uppercase text-xs tracking-wider font-mono shadow-lg transition-all focus:outline-none select-none cursor-pointer flex justify-center items-center"
              >
                {isAuthLoading ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                ) : authMode === "login" ? (
                  "Initiate Session"
                ) : (
                  "Create Account"
                )}
              </button>
            </form>
          </motion.div>
        </div>

        <footer className="relative z-10 w-full text-center border-t border-zinc-800/40 pt-4 max-w-sm mx-auto">
          <span className="text-zinc-650 text-[9px] block uppercase tracking-widest mb-1 font-semibold text-zinc-500">
            Powered by Gemini 3.1 & Cloud Persistence
          </span>
          <span className="text-white font-bold tracking-tight text-sm">
            Created with Love by Kishan Chaurasiya
          </span>
        </footer>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#020205] font-sans text-white overflow-x-hidden selection:bg-fuchsia-500/30 flex flex-col justify-between">
      {/* 1. Cinematic Background Ambient Glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-fuchsia-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* 2. Decorative Side Text - Hidden on small displays, gorgeous desktop layout addition */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 [writing-mode:vertical-lr] rotate-180 hidden xl:flex space-x-12 opacity-10 pointer-events-none z-0">
        <span className="text-6xl font-black uppercase tracking-tighter">INTELLIGENT</span>
        <span className="text-6xl font-black uppercase tracking-tighter">Witty Sassy Smart</span>
      </div>
      <div className="absolute right-8 top-1/2 -translate-y-1/2 [writing-mode:vertical-lr] hidden xl:flex space-x-12 opacity-10 pointer-events-none z-0">
        <span className="text-6xl font-black uppercase tracking-tighter">REALTIME</span>
        <span className="text-6xl font-black uppercase tracking-tighter">VOICE ONLY</span>
      </div>

      {/* Main Layout Container */}
      <div className="relative z-10 flex flex-col min-h-screen max-w-lg mx-auto w-full px-5 py-8 justify-between">
        
        {/* A. Elegant Top Header bar */}
        <header className="flex items-center justify-between py-2 border-b border-zinc-800/50 mb-4 z-25">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-fuchsia-500 rounded-full shadow-[0_0_10px_#d946ef]"></div>
            <span className="text-2xl font-bold tracking-tighter uppercase italic text-white cursor-pointer" onClick={() => { setShowHistoryDrawer(true); fetchHistory(); }}>ilma</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Display logged-in user name, custom photo & settings icon */}
            <div className="flex items-center gap-2 mr-2">
              <div 
                id="edit-name-trigger"
                onClick={() => {
                  setIsEditingProfile(true);
                  setProfileNameInput(currentUser?.name || "");
                  setProfilePhotoInput(currentUser?.photo || "");
                }}
                className="flex items-center gap-2 cursor-pointer group bg-zinc-900/35 hover:bg-zinc-900/80 p-1 px-3 rounded-full border border-zinc-800/80 transition-all select-none"
                title="Click to Edit Profile & Photo"
              >
                {currentUser?.photo ? (
                  <img
                    src={currentUser.photo}
                    alt="User"
                    className="w-5 h-5 rounded-full object-cover border border-fuchsia-400 group-hover:scale-105 transition-all"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-fuchsia-500 to-indigo-500 text-white text-[9px] font-bold flex items-center justify-center border border-zinc-700 font-mono">
                    {currentUser?.name ? currentUser.name[0].toUpperCase() : "U"}
                  </div>
                )}
                <span className="text-white text-[11px] font-bold group-hover:text-fuchsia-400 transition-colors">
                  {currentUser?.name || "Guest"}
                </span>
                <span className="text-[10px] text-zinc-500 opacity-60">✏️</span>
              </div>

              {/* Gears Settings button option */}
              <button
                id="settings-modal-trigger"
                onClick={() => {
                  setShowSettingsModal(true);
                  setSettingsTab("image");
                }}
                className="p-1 px-2.5 rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-650 hover:bg-zinc-900/60 transition-all cursor-pointer text-[10px] font-mono tracking-wider uppercase font-extrabold flex items-center gap-1"
                title="ilma Creative & Settings"
              >
                ⚙️ Settings
              </button>
            </div>

            {/* Mute output button */}
            {status === "connected" && (
              <button
                id="mute-btn"
                onClick={() => {
                  setIsMuted(!isMuted);
                  if (activeSourcesRef.current.length > 0) {
                    handleInterruption();
                  }
                }}
                className={`p-1.5 rounded-lg border transition-all hover:bg-zinc-950/80 cursor-pointer ${
                  isMuted
                    ? "border-red-500/40 text-red-400 bg-red-950/20"
                    : "border-zinc-800 text-zinc-400"
                }`}
                title={isMuted ? "Unmute vocal responses" : "Mute vocal responses"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            )}

            {/* View history log */}
            <button
              id="view-log"
              onClick={() => {
                setShowHistoryDrawer(true);
                fetchHistory();
              }}
              className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition-colors bg-zinc-900/30 cursor-pointer animate-pulse"
              title="Open Chat & Action History Logs"
            >
              📊
            </button>

            {/* Security Logout Button */}
            <button
              id="logout-btn"
              onClick={handleLogout}
              className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-505/10 transition-colors cursor-pointer"
              title="Log Out Securely"
            >
              🔒
            </button>
          </div>
        </header>

        {/* B. Core Interactive Stage */}
        <main className="flex-1 flex flex-col justify-center items-center py-4 gap-8 relative">
          
          {/* Floating personality comments decoration */}
          <div className="absolute top-2 left-[-15%] transform -rotate-6 bg-zinc-900/80 border border-zinc-800/80 px-4 py-2 rounded-2xl shadow-xl max-w-[170px] hidden sm:block pointer-events-none">
            <p className="text-zinc-300 text-[11px] leading-relaxed">"Don't be shy, sugar. What's on your mind?"</p>
          </div>
          <div className="absolute bottom-16 right-[-15%] transform rotate-3 bg-zinc-900/80 border border-zinc-800/80 px-4 py-2 rounded-2xl shadow-xl max-w-[170px] hidden sm:block pointer-events-none">
            <p className="text-zinc-300 text-[11px] leading-relaxed">"I'm smart, witty, and listening... try me."</p>
          </div>

          {/* Status Instructions displaying current mood */}
          <div className="w-full text-center px-4 max-w-sm mt-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMoodText}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-2.5"
              >
                <div className="inline-flex gap-1 items-center px-2.5 py-0.5 rounded-full bg-fuchsia-950/20 border border-fuchsia-900/30 text-[10px] uppercase font-mono text-fuchsia-400 tracking-wider">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>ilma's Mood</span>
                </div>
                <p className="text-sm font-medium leading-relaxed tracking-wide text-zinc-200 italic">
                  "{activeMoodText}"
                </p>
                {status === "disconnected" && (
                  <p className="text-xs text-zinc-500 font-mono mt-1">
                    Tap the central glowing orb to speak!
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Central Cybernetic Orb with sound reactivity and multiple ripples */}
          <div className="relative flex items-center justify-center my-6">
            {/* Design Ripples */}
            <div className="absolute w-[360px] h-[360px] border border-cyan-500/10 rounded-full pointer-events-none scale-90 sm:scale-100" />
            <div className="absolute w-[290px] h-[290px] border border-fuchsia-500/20 rounded-full pointer-events-none scale-90 sm:scale-100" />
            <div className="absolute w-[240px] h-[240px] bg-gradient-to-tr from-fuchsia-600/10 to-cyan-400/10 rounded-full blur-xl pointer-events-none scale-90 sm:scale-100" />

            {/* Expanded active pulse waves */}
            <AnimatePresence>
              {status === "connected" && voiceState !== "idle" && (
                <>
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-fuchsia-500/20 pointer-events-none"
                    initial={{ scale: 1 }}
                    animate={{ scale: dynamicOrbScale * 1.5, opacity: 0 }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.4,
                      ease: "easeOut",
                    }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full border border-cyan-500/30 pointer-events-none"
                    initial={{ scale: 1 }}
                    animate={{ scale: dynamicOrbScale * 1.8, opacity: 0 }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.8,
                      ease: "easeOut",
                      delay: 0.4,
                    }}
                  />
                </>
              )}
            </AnimatePresence>

            {/* Main Interactive Button Wrapper */}
            <motion.button
              id="power-orb"
              onClick={handleToggleClick}
              animate={{
                scale: dynamicOrbScale,
              }}
              transition={{
                type: "spring",
                stiffness: 120,
                damping: 10,
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center cursor-pointer transition-colors duration-500 backdrop-blur-md ${currentStyles.bg}`}
            >
              <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center flex-col p-4">
                {/* Spinning/rotating loading border (Connecting visual state) */}
                {status === "connecting" && (
                  <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-amber-400/80 animate-spin pointer-events-none" />
                )}

                {/* Glowing Particle Effects inside the center */}
                <div
                  className="absolute inset-6 rounded-full opacity-60 filter blur-xl transition-all duration-500"
                  style={{ backgroundColor: currentStyles.glowColor }}
                />

                {/* Icon / Waveform Representation */}
                <div className="relative z-20 flex flex-col items-center justify-center gap-1">
                  {status === "disconnected" ? (
                    <>
                      <Power className="w-9 h-9 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.6)] mb-1" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-300 font-bold">
                        Start ilma
                      </span>
                    </>
                  ) : status === "connecting" ? (
                    <>
                      <Sparkles className="w-9 h-9 text-amber-300 animate-pulse mb-1" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-semibold">
                        Waking...
                      </span>
                    </>
                  ) : status === "connected" ? (
                    <>
                      {voiceState === "speaking" ? (
                        <div className="flex gap-1.5 h-10 items-end mb-2 justify-center">
                          {/* Audio Waveform Bars responsive to RMS volume */}
                          {[...Array(5)].map((_, i) => {
                            const heights = [16, 32, 24, 40, 20];
                            const delayTimes = [0, 0.15, 0.3, 0.45, 0.1];
                            return (
                              <motion.span
                                key={i}
                                animate={{
                                  height: [6, heights[i] * (speakerVolume * 0.95), 6],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.5,
                                  delay: delayTimes[i],
                                  ease: "easeInOut",
                                }}
                                className="w-1.5 rounded-full bg-gradient-to-t from-fuchsia-500 to-fuchsia-300"
                              />
                            );
                          })}
                        </div>
                      ) : voiceState === "listening" ? (
                        <div className="flex gap-1.5 h-10 items-end mb-2 justify-center">
                          {/* Live Listening Waveforms */}
                          {[...Array(5)].map((_, i) => {
                            const heights = [12, 28, 42, 30, 18];
                            const delayTimes = [0.1, 0.25, 0.05, 0.3, 0.15];
                            return (
                              <motion.span
                                key={i}
                                animate={{
                                  height: [6, heights[i] * (micVolume * 0.9), 6],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.65,
                                  delay: delayTimes[i],
                                  ease: "easeInOut",
                                }}
                                className="w-1.5 rounded-full bg-gradient-to-t from-cyan-400 to-teal-300"
                              />
                            );
                          })}
                        </div>
                      ) : (
                        // Idle active state
                        <div className="text-center mb-1.5">
                          <motion.div
                            animate={{
                              scale: [1, 1.15, 1],
                            }}
                            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          >
                            <Heart className="w-8 h-8 text-indigo-400 drop-shadow-[0_0_10px_rgba(99,102,241,0.5)] animate-pulse" />
                          </motion.div>
                        </div>
                      )}
                      
                      {/* Central Small SVG Mic representation */}
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 256 256" className="text-zinc-400 mt-1">
                        <path d="M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0ZM208,128a8,8,0,0,1-16,0,64,64,0,0,0-128,0,8,8,0,0,1-16,0,80.11,80.11,0,0,1,72,79.6V232a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,208,128Z"></path>
                      </svg>
                    </>
                  ) : (
                    <>
                      <Power className="w-9 h-9 text-red-500 mb-1" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold">
                        Retry ilma
                      </span>
                    </>
                  )}
                </div>
              </div>
            </motion.button>

            {/* Design Status Label directly below orb */}
            <div className="absolute -bottom-16 flex flex-col items-center">
              <span className={`font-bold tracking-[0.2em] uppercase text-xs mb-0.5 animate-pulse ${
                voiceState === "speaking" ? "text-fuchsia-400" : voiceState === "listening" ? "text-cyan-400" : currentStyles.text
              }`}>
                {currentStyles.statusLabel}
              </span>
              <span className="text-zinc-500 text-[10px] uppercase tracking-tighter">Gemini 3.1 Flash Live</span>
            </div>
          </div>

          {/* C. Interactive Information / Dynamic Link Feed Card */}
          <div className="w-full flex flex-col gap-4 mt-16">
            {/* Display Connection Failures if encountered */}
            {status === "error" && errorMessage && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-500/20 bg-red-950/20 text-red-200 text-xs shadow-lg">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold block font-mono">Error Occurred</span>
                  <p className="leading-snug">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Display tool opened links (so we bypass popup blocks!) */}
            <AnimatePresence>
              {toolEvents.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, p: 0 }}
                  className="w-full p-4 bg-zinc-900/60 rounded-2xl border border-zinc-800/80 backdrop-blur-md text-zinc-200 text-xs space-y-3"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-fuchsia-400 border-b border-zinc-800/50 pb-1.5">
                    <span className="uppercase tracking-widest font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                      ilma's Live Action Engine
                    </span>
                    <button
                      id="clear-tools"
                      onClick={() => setToolEvents([])}
                      className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  
                  <div className="space-y-3 max-h-36 overflow-y-auto pr-1">
                    {toolEvents.map((ev, index) => {
                      const getToolIcon = (label: string) => {
                        const l = label.toLowerCase();
                        if (l.includes("google")) return <Search className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
                        if (l.includes("youtube")) return <Youtube className="w-3.5 h-3.5 text-red-500 shrink-0" />;
                        if (l.includes("spotify")) return <Music className="w-3.5 h-3.5 text-green-400 shrink-0" />;
                        if (l.includes("whatsapp")) return <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
                        return <ExternalLink className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />;
                      };

                      return (
                        <motion.div
                          key={ev.id}
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`p-3 rounded-xl border flex flex-col gap-2 ${
                            index === 0
                              ? "border-fuchsia-500/30 bg-fuchsia-500/5"
                              : "border-zinc-800 bg-zinc-900/35"
                          }`}
                        >
                          <p className="italic text-[11px] leading-relaxed text-pink-300 font-medium">
                            ilma says: "{ev.sassyMessage}"
                          </p>
                          <hr className="border-pink-500/10" />
                          <div className="flex items-center justify-between gap-1 mt-0.5">
                            <span className="font-mono text-[10px] text-zinc-400 font-semibold truncate flex items-center gap-1.5">
                              {getToolIcon(ev.label)}
                              {ev.label}
                            </span>
                            <a
                              href={ev.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider font-mono text-fuchsia-400 hover:text-fuchsia-300 transition-colors"
                            >
                              Go to Link
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* E. Sassy Search & Inquire Engine (Manual search below) */}
          <div className="w-full mt-4 p-4 rounded-2xl bg-zinc-900/35 border border-zinc-800/80 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-400 font-extrabold uppercase tracking-widest">
                <Search className="w-3.5 h-3.5" />
                <span>ilma Search & Knowledge Engine</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <span className="text-[8px] font-mono text-zinc-500 uppercase">Live Web Grounding</span>
              </div>
            </div>

            <form onSubmit={handleManualSearch} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  required
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-cyan-500/60 rounded-xl pl-3.5 pr-8 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                  placeholder="Search or ask anything to gain knowledge..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs bg-transparent border-none cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={isSearching || !searchQuery.trim()}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 disabled:opacity-35 disabled:pointer-events-none text-white text-[10px] uppercase font-mono tracking-wider font-extrabold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isSearching ? "Seeking..." : "Search"}
              </button>
            </form>

            {/* Loader view */}
            {isSearching && (
              <div className="py-6 flex flex-col items-center justify-center gap-2">
                <div className="w-6 h-6 rounded-full border-2 border-t-cyan-400 border-r-transparent border-zinc-800 animate-spin"></div>
                <span className="text-[10px] font-mono text-cyan-400 tracking-wider uppercase animate-pulse">Finding the correct answer...</span>
              </div>
            )}

            {/* Search results rendering */}
            <AnimatePresence>
              {searchResult && !isSearching && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="pt-1.5"
                >
                  <div className="p-3.5 rounded-xl border border-cyan-500/10 bg-cyan-950/5 space-y-3 relative overflow-hidden">
                    {/* Decorative corner flash */}
                    <div className="absolute top-0 right-0 w-2 h-2 bg-cyan-500/30 rounded-bl-lg"></div>
                    
                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-400 pb-1.5 border-b border-zinc-800/55">
                      <span className="text-cyan-400 uppercase tracking-widest font-extrabold">VERIFIED KNOWLEDGE MATRIX</span>
                      <button
                        type="button"
                        onClick={() => { setSearchResult(null); setLastSearchQuery(""); }}
                        className="hover:text-white transition-colors cursor-pointer text-zinc-500 underline"
                      >
                        Clear
                      </button>
                    </div>

                    <div className="text-[11px] font-sans text-zinc-300 leading-snug">
                      Inquired: <span className="text-white font-bold italic">"{lastSearchQuery}"</span>
                    </div>

                    <hr className="border-zinc-800/40" />

                    {/* Sassy markdown response block */}
                    <div className="text-xs text-zinc-200 leading-relaxed space-y-2 select-text">
                      {renderParsedMarkdown(searchResult.answer)}
                    </div>

                    {searchResult.sources && searchResult.sources.length > 0 && (
                      <div className="pt-2 border-t border-zinc-800/45 space-y-1.5">
                        <span className="text-[9px] font-mono uppercase text-zinc-500 block font-bold">
                          Sources verified from across the web:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {searchResult.sources.map((src: any, idx: number) => (
                            <a
                              key={idx}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 bg-zinc-950 border border-zinc-800 hover:border-cyan-500/40 text-[9px] font-mono text-cyan-300 py-1 px-2.5 rounded-lg transition-colors truncate max-w-[150px] shadow-sm"
                              title={src.title}
                            >
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{src.title || "Web Link"}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* D. Design footer layout matching request */}
        <footer className="w-full mt-8 pt-4 border-t border-zinc-800/40 flex justify-between items-end z-10">
          <div className="flex flex-col">
            <span className="text-zinc-600 text-[10px] uppercase tracking-widest font-bold">System Status</span>
            <span className="text-cyan-400 text-[11px] font-mono tracking-tight uppercase">
              LATENCY: 42MS // PCM16 16KHZ
            </span>
          </div>
          
          <div className="text-right">
            <span className="text-zinc-500 text-[10px] block uppercase tracking-widest mb-0.5">Created by</span>
            <span className="text-white font-bold tracking-tight text-base block">Kishan Chaurasiya</span>
          </div>
        </footer>

        {/* Profile Renaming Modal Dialog overlay */}
        <AnimatePresence>
          {isEditingProfile && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-xs p-5 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl relative text-left"
              >
                <button
                  id="close-profile-modal"
                  onClick={() => setIsEditingProfile(false)}
                  className="absolute top-3 right-3 text-zinc-400 hover:text-white cursor-pointer bg-transparent border-none"
                >
                  <X className="w-4 h-4" />
                </button>
                
                <h3 className="font-mono text-xs uppercase tracking-wider text-fuchsia-400 font-bold mb-3">
                  Update Charming Profile
                </h3>
                
                <p className="text-[10px] text-zinc-400 mb-4 font-sans leading-relaxed">
                  Set your charming name and profile photo. ilma will immediately adapt and address you with your new details!
                </p>

                <form onSubmit={handleUpdateNameSubmit} className="space-y-4">
                  {/* Avatar Upload Container */}
                  <div className="flex flex-col items-center gap-2 bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/40">
                    <div className="relative">
                      {profilePhotoInput ? (
                        <img
                          src={profilePhotoInput}
                          alt="Profile Avatar"
                          className="w-14 h-14 rounded-full object-cover border-2 border-fuchsia-500/80 shadow-[0_0_15px_rgba(217,70,239,0.2)]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-fuchsia-500/20 to-indigo-500/20 border border-zinc-800 flex items-center justify-center text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-indigo-300">
                          {profileNameInput ? profileNameInput[0].toUpperCase() : "U"}
                        </div>
                      )}
                      
                      {profilePhotoInput && (
                        <button
                          type="button"
                          onClick={() => setProfilePhotoInput("")}
                          className="absolute -top-1 -right-1 bg-red-500/90 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px] font-bold border border-red-300 cursor-pointer shadow-md"
                          title="Remove Photo"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-zinc-400 cursor-pointer hover:text-white transition-colors py-1 px-2.5 bg-zinc-900 border border-zinc-800 rounded-md">
                      Choose Pic
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              alert("Please select a smaller photo file (under 2MB) for optimal storage!");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setProfilePhotoInput(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase text-zinc-500 font-bold block">Charming Nickname</label>
                    <input
                      id="update-name-input"
                      type="text"
                      required
                      value={profileNameInput}
                      onChange={(e) => setProfileNameInput(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500"
                      placeholder="Your name"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      id="save-profile"
                      type="submit"
                      className="flex-1 py-2 bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white text-[10px] uppercase font-mono tracking-wider font-extrabold rounded-lg shadow-md cursor-pointer select-none text-center"
                    >
                      Save & Reactivate
                    </button>
                    <button
                      id="cancel-profile"
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-3.5 py-2 border border-zinc-800 hover:bg-zinc-800/50 text-zinc-400 text-[10px] uppercase font-mono tracking-wider font-extrabold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Actions & Event History drawer overlay */}
        <AnimatePresence>
          {showHistoryDrawer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex justify-end z-[45] backdrop-blur-sm"
              onClick={() => setShowHistoryDrawer(false)}
            >
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="w-full max-w-sm h-full bg-zinc-950 border-l border-zinc-900 shadow-2xl p-6 flex flex-col justify-between text-left"
                onClick={(e) => e.stopPropagation()} // Stop bubble up dismiss
              >
                <div className="space-y-6 flex-1 flex flex-col min-h-0">
                  <div className="flex justify-between items-center pb-3 border-b border-zinc-900">
                    <div>
                      <h3 className="text-sm font-bold tracking-wider uppercase text-zinc-200">
                        📋 Interaction Log
                      </h3>
                      <p className="text-[10px] font-mono text-zinc-500">History for {currentUser?.name}</p>
                    </div>
                    <button
                      id="close-drawer"
                      onClick={() => setShowHistoryDrawer(false)}
                      className="p-1 px-1.5 rounded-lg border border-zinc-900 bg-zinc-900/40 text-zinc-400 hover:text-white cursor-pointer bg-transparent"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* History elements lists */}
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
                    {historyEvents.length === 0 ? (
                      <div className="text-center py-16 text-zinc-650 font-mono text-[10px] space-y-2">
                        <p>No activity records found.</p>
                        <p className="text-zinc-500 italic">Try waking up ilma and asking her to search or open links!</p>
                      </div>
                    ) : (
                      historyEvents.map((item) => {
                        const dateText = new Date(item.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        });
                        
                        return (
                          <div
                            key={item.id}
                            className="p-3 bg-zinc-900/45 rounded-xl border border-zinc-900 space-y-2 text-[11px]"
                          >
                            <div className="flex justify-between items-center text-[9px] font-mono">
                              <span className={`uppercase tracking-widest font-extrabold ${
                                item.type === "toolCall" ? "text-fuchsia-400" : "text-cyan-400"
                              }`}>
                                {item.type === "toolCall" ? "ilma action triggered" : "system activity"}
                              </span>
                              <span className="text-zinc-500">{dateText}</span>
                            </div>

                            {item.type === "toolCall" ? (
                              <div className="space-y-1.5">
                                <p className="italic text-zinc-300 leading-relaxed">
                                  " {item.sassyMessage} "
                                </p>
                                <div className="p-2 rounded-lg bg-zinc-950/60 font-mono text-[10px] flex justify-between items-center gap-1.5 overflow-hidden">
                                  <span className="text-fuchsia-300 truncate">{item.label}</span>
                                  {item.url && (
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-cyan-400 font-bold hover:underline shrink-0"
                                    >
                                      Go
                                    </a>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <p className="text-zinc-400 leading-snug">{item.sassyMessage}</p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-900 flex justify-between items-center">
                  <button
                    id="clear-all-history"
                    onClick={handleClearHistory}
                    disabled={historyEvents.length === 0}
                    className="p-2 px-4 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 text-[10px] font-mono tracking-widest uppercase font-bold disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    Clear Log
                  </button>
                  <span className="text-[11px] font-bold text-white uppercase tracking-widest">
                    Kishan
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings & Creative Media Tools Modal */}
        <AnimatePresence>
          {showSettingsModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 15, opacity: 0 }}
                className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl shadow-3xl overflow-hidden relative text-left"
              >
                {/* Close Button */}
                <button
                  id="close-settings-modal"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setGeneratedVideoPlaying(false);
                  }}
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer hover:bg-zinc-900 p-1 rounded-lg border-none bg-transparent"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Header Banner */}
                <div className="p-4 border-b border-zinc-900/60 bg-gradient-to-r from-zinc-950 to-indigo-950/20">
                  <h3 className="font-mono text-[11px] uppercase tracking-widest font-extrabold text-indigo-400 flex items-center gap-1.5">
                    ⚙️ ilma Settings & Creator
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-sans mt-1">
                    Design custom graphics or launch visual timelines assisted by ilma's tools.
                  </p>
                </div>

                {/* Tab selectors */}
                <div className="flex border-b border-zinc-905 bg-zinc-950 font-mono text-[10px] uppercase font-bold tracking-wider">
                  <button
                    onClick={() => setSettingsTab("image")}
                    className={`flex-1 py-2.5 text-center transition-all ${
                      settingsTab === "image"
                        ? "text-fuchsia-400 border-b border-fuchsia-400 bg-fuchsia-500/5 font-extrabold"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🎨 Create Image
                  </button>
                  <button
                    onClick={() => setSettingsTab("video")}
                    className={`flex-1 py-2.5 text-center transition-all ${
                      settingsTab === "video"
                        ? "text-cyan-400 border-b border-cyan-400 bg-cyan-500/5 font-extrabold"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🎬 Create Video
                  </button>
                </div>

                {/* Tab content */}
                <div className="p-4 space-y-4">
                  {settingsTab === "image" && (
                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase font-bold text-zinc-550">Image Description Prompt</label>
                        <input
                          type="text"
                          value={imagePrompt}
                          onChange={(e) => setImagePrompt(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500"
                          placeholder="e.g. Glowing cyber cat, retrowave grid sunset"
                        />
                      </div>

                      <button
                        onClick={handleGenerateCreativeImage}
                        disabled={isGeneratingImage || !imagePrompt.trim()}
                        className="w-full py-2 bg-gradient-to-r from-fuchsia-500 to-indigo-500 hover:opacity-90 disabled:opacity-30 disabled:pointer-events-none text-white text-[10px] uppercase font-mono tracking-widest font-extrabold rounded-lg shadow-lg cursor-pointer"
                      >
                        {isGeneratingImage ? "Rendering Image Core..." : "⚡ Generate Graphic"}
                      </button>

                      {/* Rendering logs */}
                      {isGeneratingImage && (
                        <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl font-mono text-[8px] text-fuchsia-400/80 space-y-1 select-none">
                          {imageGenLog.map((log, idx) => (
                            <p key={idx}>{log}</p>
                          ))}
                        </div>
                      )}

                      {/* Image result */}
                      {generatedImageUrl && (
                        <div className="space-y-2 bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-900">
                          <img
                            src={generatedImageUrl}
                            alt="AI generated"
                            className="w-full rounded-lg object-cover shadow-md aspect-video"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 px-1">
                            <span>Dimensions: 1024 x 1024</span>
                            <a
                              href={generatedImageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-fuchsia-400 font-extrabold hover:underline"
                            >
                              Download Full Res
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {settingsTab === "video" && (
                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase font-bold text-zinc-550">Video Duration (Max 5-10s constraint)</label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setVideoDuration(5)}
                            className={`flex-1 py-1.5 font-mono text-[9px] font-bold rounded-lg uppercase border transition-all cursor-pointer ${
                              videoDuration === 5
                                ? "bg-cyan-500/10 border-cyan-400 text-cyan-300"
                                : "bg-transparent border-zinc-800 text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            ⏱️ 5 Seconds
                          </button>
                          <button
                            type="button"
                            onClick={() => setVideoDuration(10)}
                            className={`flex-1 py-1.5 font-mono text-[9px] font-bold rounded-lg uppercase border transition-all cursor-pointer ${
                              videoDuration === 10
                                ? "bg-cyan-500/10 border-cyan-400 text-cyan-300"
                                : "bg-transparent border-zinc-800 text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            ⏱️ 10 Seconds
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase font-bold text-zinc-550">Action Prompt</label>
                        <input
                          type="text"
                          value={videoPrompt}
                          onChange={(e) => setVideoPrompt(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                          placeholder="e.g. Highway grid space zoom, neon light waves"
                        />
                      </div>

                      <button
                        onClick={handleGenerateCreativeVideo}
                        disabled={isGeneratingVideo || !videoPrompt.trim()}
                        className="w-full py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:opacity-90 disabled:opacity-30 disabled:pointer-events-none text-white text-[10px] uppercase font-mono tracking-widest font-extrabold rounded-lg shadow-lg cursor-pointer"
                      >
                        {isGeneratingVideo ? "Compiling Procedural Timeline..." : "🎬 Render Simulated Video"}
                      </button>

                      {/* Video Render Progress */}
                      {isGeneratingVideo && (
                        <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl font-mono text-[9px] text-cyan-400/80 space-y-1.5">
                          <p className="animate-pulse">Rendering canvas shader matrices...</p>
                          <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                              initial={{ width: 0 }}
                              animate={{ width: "100%" }}
                              transition={{ duration: 2.3 }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Generated Live Render Canvas Player */}
                      {generatedVideoPlaying && !isGeneratingVideo && (
                        <div className="space-y-2 bg-zinc-950 p-2.5 rounded-xl border border-zinc-900">
                          <canvas
                            ref={videoCanvasRef}
                            width={320}
                            height={200}
                            className="w-full rounded-lg bg-zinc-900 aspect-video shadow-lg"
                          />
                          
                          {/* Playback Controls / Info panel */}
                          <div className="flex justify-between items-center bg-zinc-900/40 p-2 rounded-lg border border-zinc-850">
                            {/* Speed selector */}
                            <div className="flex items-center gap-1 text-[9px] font-mono">
                              <span className="text-zinc-500 font-bold">SPEED:</span>
                              {[1, 1.5, 2].map((sp) => (
                                <button
                                  key={sp}
                                  type="button"
                                  onClick={() => setVideoPlaySpeed(sp)}
                                  className={`px-1.5 py-0.5 rounded font-bold ${
                                    videoPlaySpeed === sp
                                      ? "bg-cyan-500 text-black"
                                      : "bg-zinc-800 text-zinc-400 hover:text-white"
                                  }`}
                                >
                                  {sp}x
                                </button>
                              ))}
                            </div>

                            {/* loop length limit tag confirmation */}
                            <p className="text-[8px] font-mono text-cyan-400 font-bold">
                              {videoDuration}S LOOP VERIFIED (SAFE LIMIT)
                            </p>
                          </div>

                          {/* Dynamic Recording / Download Core Trigger */}
                          <div className="pt-1.5">
                            {isRecordingVideo ? (
                              <div className="py-2 px-3 bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 rounded-xl flex items-center justify-between text-[9px] font-mono animate-pulse">
                                <span>📹 COMPILING VIDEO TRACK...</span>
                                <span className="font-extrabold">{generatedVideoSeconds}s / {videoDuration}s</span>
                              </div>
                            ) : recordedVideoUrl ? (
                              <a
                                href={recordedVideoUrl}
                                download={`${videoPrompt.toLowerCase().replace(/\s+/g, '_')}_video.webm`}
                                className="block w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white text-[10px] uppercase font-mono tracking-widest font-extrabold rounded-lg text-center shadow-lg transition-all"
                              >
                                📥 Download WebM Video ({videoDuration}s)
                              </a>
                            ) : (
                              <div className="py-2 px-3 bg-zinc-900 border border-zinc-850 text-zinc-500 rounded-xl text-center text-[9px] font-mono">
                                Prelinking video buffers...
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Section containing quick Actions & Logout trigger */}
                <div className="p-4 border-t border-zinc-905 bg-zinc-950/60 flex items-center justify-between">
                  <p className="text-[9px] font-mono text-zinc-500">
                    ilma Secure Core v1.4
                  </p>
                  <button
                    id="settings-logout"
                    onClick={handleLogout}
                    className="p-1.5 px-3 rounded-lg bg-red-950/20 hover:bg-red-900/20 border border-red-900/30 text-red-00 hover:text-red-300 font-sans text-[10px] font-bold cursor-pointer"
                  >
                    🔒 Sign Out
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Siri / Alexa Outgoing Call Dialogue Screen Panel */}
        <AnimatePresence>
          {activeCall?.active && (
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 210 }}
              className="fixed inset-0 bg-black/95 z-[55] flex flex-col justify-between p-8 text-center"
            >
              {/* Call identity top */}
              <div className="pt-10 space-y-2">
                <span className="p-1 px-2 text-[8px] font-mono uppercase bg-emerald-500/10 border border-emerald-500/30 rounded text-emerald-400 tracking-widest font-extrabold animate-pulse">
                  ☎️ Siri/Alexa Cellular Link Active
                </span>
                <h1 className="text-3xl font-black uppercase text-white tracking-tighter pt-3">
                  {activeCall.phoneNumber}
                </h1>
                <p className="text-zinc-400 font-mono text-xs">
                  {currentUser && `${currentUser.name}'s Connection`}
                </p>
              </div>

              {/* Call waveform graphic / Beating phone graphic */}
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="relative flex items-center justify-center">
                  <motion.div
                    className="absolute w-24 h-24 rounded-full bg-emerald-500/10"
                    animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
                  />
                  <motion.div
                    className="absolute w-24 h-24 rounded-full bg-emerald-500/20"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 0.5 }}
                  />
                  <div className="relative w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                    <PhoneOutgoing className="w-7 h-7 text-white" />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                    CONNECTED ELAPSED TIME
                  </p>
                  <p className="text-lg font-mono font-bold text-emerald-400">
                    00:{activeCall.timer.toString().padStart(2, "0")}
                  </p>
                </div>
              </div>

              {/* End call button bottom */}
              <div className="pb-10">
                <button
                  id="terminate-phone-call"
                  onClick={() => {
                    setActiveCall(null);
                  }}
                  className="w-16 h-16 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all cursor-pointer mx-auto border-none"
                  title="Hang Up"
                >
                  <PhoneOff className="w-6 h-6" />
                </button>
                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest pt-4">
                  TAP BUTTON TO DISCONNECT SIMULATOR
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const renderParsedMarkdown = (rawText: string) => {
  if (!rawText) return null;
  
  const lines = rawText.split("\n");
  let inList = false;
  let listItems: string[] = [];
  const renderedElements: React.ReactNode[] = [];
  
  const flushList = (key: string) => {
    if (listItems.length > 0) {
      renderedElements.push(
        <ul key={`ul-${key}`} className="list-disc pl-5 space-y-1 my-1">
          {listItems.map((item, i) => (
            <li key={i} className="text-zinc-200">
              {parseInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith("### ")) {
      flushList(`h3-${idx}`);
      renderedElements.push(
        <h4 key={idx} className="text-sm font-bold text-fuchsia-400 tracking-wide mt-3 mb-1.5">
          {parseInlineMarkdown(trimmed.replace(/^### /, ""))}
        </h4>
      );
    } else if (trimmed.startsWith("## ")) {
      flushList(`h2-${idx}`);
      renderedElements.push(
        <h3 key={idx} className="text-base font-extrabold text-cyan-400 tracking-wide mt-4 mb-2">
          {parseInlineMarkdown(trimmed.replace(/^## /, ""))}
        </h3>
      );
    } else if (trimmed.startsWith("# ")) {
      flushList(`h1-${idx}`);
      renderedElements.push(
        <h2 key={idx} className="text-lg font-black text-white tracking-widest uppercase mt-4 mb-2.5">
          {parseInlineMarkdown(trimmed.replace(/^# /, ""))}
        </h2>
      );
    } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      inList = true;
      listItems.push(trimmed.substring(2));
    } else if (trimmed === "") {
      flushList(`blank-${idx}`);
    } else {
      flushList(`p-${idx}`);
      renderedElements.push(
        <p key={idx} className="leading-relaxed hover:text-white transition-colors duration-150 py-0.5 mt-0.5">
          {parseInlineMarkdown(trimmed)}
        </p>
      );
    }
  });
  
  flushList(`final`);
  
  return <div className="space-y-2">{renderedElements}</div>;
};

const parseInlineMarkdown = (text: string) => {
  let currentKey = 0;
  
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const splitParts = text.split(regex);
  
  return splitParts.map((part) => {
    currentKey++;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={currentKey} className="text-white font-extrabold bg-fuchsia-500/10 px-1 py-0.5 rounded">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={currentKey} className="font-mono text-[10px] bg-zinc-950 border border-zinc-800 px-1.5 py-0.5 rounded text-amber-300">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};
