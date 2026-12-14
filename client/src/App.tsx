import { useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  Brush, Eraser, Users, Copy, Send, Upload, LogOut, RotateCcw,
  Trash2, Trophy, Clock3, Sparkles, Crown, Pencil, DoorOpen, Volume2, VolumeX
} from "lucide-react";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

type Avatar = { face: string; hair: string; top: string; accessory: string; skinColor: string; hairColor: string; topColor: string };

function AvatarSprite({ avatar, className = "" }: { avatar?: Avatar; className?: string }) {
  const a = avatar || { face: "round", hair: "curls", top: "hoodie", accessory: "none", skinColor: "#f2bd91", hairColor: "#513323", topColor: "#ff684f" };
  const face = a.face || "round";
  const hair = a.hair || "crop";
  const outfit = a.top || "hoodie";
  const accessory = a.accessory || "none";
  const stroke = "#29223f";
  const body = outfit === "dress" ? "M59 117 Q80 108 101 117 L124 190 Q80 205 36 190Z"
    : outfit === "wizard" ? "M59 117 Q80 108 101 117 L119 191 L41 191Z"
    : outfit === "astronaut" ? "M52 113 Q80 101 108 113 L115 171 H45Z"
    : outfit === "dino" ? "M55 116 L70 108 L80 118 L90 108 L105 116 L112 170 H48Z"
    : outfit === "overalls" ? "M54 115 L70 108 L80 119 L90 108 L106 115 L111 170 H49Z"
    : outfit === "suit" ? "M54 115 L69 107 L80 120 L91 107 L106 115 L112 170 H48Z"
    : "M53 115 L68 107 L80 120 L92 107 L107 115 L113 170 H47Z";
  const hairBack = hair === "long" || hair === "ponytail" || hair === "bob"
    ? "M43 72 Q35 19 80 18 Q125 19 117 72 L119 137 Q110 151 100 132 L101 66 H59 L60 132 Q49 150 40 136Z"
    : hair === "afro" ? "M35 66 Q24 17 65 18 Q80 2 96 17 Q137 13 125 68 L113 83 H47Z"
    : "M43 66 Q38 22 80 20 Q122 22 117 66Z";
  const hairFront = hair === "spikes"
    ? "M43 59 L35 29 L59 42 L61 12 L80 37 L99 10 L101 42 L125 27 L116 65 Q98 48 80 52 Q60 48 43 59Z"
    : hair === "mohawk" ? "M67 43 Q60 11 80 5 Q100 11 93 43 L99 58 H61Z"
    : hair === "curls" || hair === "afro"
    ? "M43 59 Q31 35 49 31 Q48 9 68 25 Q79 5 91 24 Q112 10 111 34 Q132 38 116 63 Q99 48 80 52 Q59 48 43 59Z"
    : hair === "ponytail" ? "M103 31 Q132 21 132 47 Q128 66 110 58Z M43 58 Q42 24 80 22 Q118 24 117 60 Q99 47 80 50 Q60 47 43 58Z"
    : hair === "bob" || hair === "long"
    ? "M43 60 Q42 23 80 22 Q118 23 117 60 Q98 48 80 51 Q60 47 43 60Z"
    : hair === "bald" ? "" : "M43 60 Q42 23 80 22 Q118 23 117 60 Q98 48 80 51 Q60 47 43 60Z";
  return <svg className={`avatar-sprite ${className}`} viewBox="0 0 160 220" role="img" aria-label="Custom goofy character avatar">
    <ellipse cx="80" cy="210" rx="43" ry="6" fill="#29223f" opacity=".14"/>
    {/* Hair behind the head */}
    {hair !== "bald" && <path d={hairBack} fill={a.hairColor} stroke={stroke} strokeWidth="4" strokeLinejoin="round"/>}
    {/* Legs, socks and chunky shoes */}
    {outfit !== "dress" && outfit !== "wizard" && outfit !== "dino" && <path d="M62 163 L78 163 L76 196 L62 198Z M83 163 L99 163 L98 198 L84 196Z" fill={a.skinColor} stroke={stroke} strokeWidth="3"/>}
    {(outfit === "dress" || outfit === "wizard" || outfit === "dino") && <path d="M62 184 L77 184 L75 199 L62 201Z M83 184 L98 184 L97 201 L84 199Z" fill={a.skinColor} stroke={stroke} strokeWidth="3"/>}
    <path d="M56 195 Q68 188 79 199 L78 208 Q62 212 49 207 Q48 200 56 195Z M83 199 Q94 188 105 195 Q113 200 111 207 Q98 212 82 208Z" fill={outfit === "astronaut" ? "#dce8f4" : "#393044"} stroke={stroke} strokeWidth="3"/>
    {/* Arms */}
    <path d="M55 120 Q43 123 40 145 L34 161 Q31 172 41 174 Q49 175 53 162 L67 139Z M105 120 Q117 123 120 145 L126 161 Q129 172 119 174 Q111 175 107 162 L93 139Z" fill={a.skinColor} stroke={stroke} strokeWidth="4" strokeLinejoin="round"/>
    {/* Main outfit */}
    <path d={body} fill={a.topColor} stroke={stroke} strokeWidth="4" strokeLinejoin="round"/>
    {outfit === "hoodie" && <><path d="M64 111 Q80 91 96 111 L101 126 Q80 139 59 126Z" fill="#ffffff33" stroke={stroke} strokeWidth="3"/><path d="M69 130 Q80 139 91 130 L94 168 H66Z" fill="none" stroke={stroke} strokeWidth="2.5"/><path d="M74 151 V159 M86 151 V159" stroke="#fff8df" strokeWidth="3" strokeLinecap="round"/></>}
    {outfit === "tee" && <><path d="M68 109 L80 122 L92 109" fill="none" stroke="#fff8df" strokeWidth="5"/><path d="M80 127 V166" stroke={stroke} strokeWidth="2" strokeDasharray="3 4"/><path d="M61 145 Q80 153 99 145" fill="none" stroke="#fff8df" strokeWidth="3"/></>}
    {outfit === "overalls" && <><path d="M58 119 L68 112 L73 130 H87 L92 112 L102 119 L99 169 H61Z" fill="#4c83bd" stroke={stroke} strokeWidth="3"/><path d="M68 113 L70 137 M92 113 L90 137" stroke="#f4d58b" strokeWidth="7"/><circle cx="70" cy="138" r="3" fill="#ffe28a"/><circle cx="90" cy="138" r="3" fill="#ffe28a"/><path d="M67 151 H93" stroke="#315b8b" strokeWidth="3"/></>}
    {outfit === "suit" && <><path d="M67 109 L80 127 L93 109 L104 116 L94 151 L80 137 L66 151 L56 116Z" fill="#fff8df" stroke={stroke} strokeWidth="3"/><path d="M68 110 L80 127 L72 158 L57 117Z M92 110 L80 127 L88 158 L103 117Z" fill={a.topColor} stroke={stroke} strokeWidth="2.5"/><path d="M76 132 H84 L88 151 L80 160 L72 151Z" fill="#ef5261" stroke={stroke} strokeWidth="2"/></>}
    {outfit === "dress" && <><path d="M57 140 Q80 153 103 140 L119 190 Q80 204 41 190Z" fill={a.topColor} stroke={stroke} strokeWidth="3"/><path d="M80 145 V190 M50 178 Q80 190 110 178" stroke="#fff8df" strokeWidth="3" fill="none"/><path d="M68 113 Q80 130 92 113" fill="none" stroke="#fff8df" strokeWidth="4"/></>}
    {outfit === "wizard" && <><path d="M61 119 L80 137 L99 119 L117 191 H43Z" fill={a.topColor} stroke={stroke} strokeWidth="3"/><path d="M80 140 L86 157 L80 174 L74 157Z" fill="#ffdf65" stroke={stroke} strokeWidth="2"/><path d="M80 153 V182" stroke="#fff8df" strokeWidth="2" strokeDasharray="3 4"/></>}
    {outfit === "astronaut" && <><path d="M54 122 Q80 108 106 122 L108 168 H52Z" fill="#e9f1fa" stroke={stroke} strokeWidth="3"/><rect x="68" y="132" width="24" height="18" rx="5" fill="#6ab7d8" stroke={stroke} strokeWidth="2"/><circle cx="62" cy="154" r="5" fill="#f3c84b" stroke={stroke} strokeWidth="2"/><circle cx="98" cy="154" r="5" fill="#ef6b67" stroke={stroke} strokeWidth="2"/><path d="M80 157 V168" stroke="#9aa9bd" strokeWidth="3"/></>}
    {outfit === "dino" && <><path d="M54 118 L43 107 L49 132 L37 139 L55 148 L62 133Z M106 118 L117 107 L111 132 L123 139 L105 148 L98 133Z" fill="#4b9b69" stroke={stroke} strokeWidth="3"/><path d="M65 122 Q80 133 95 122 L100 168 H60Z" fill="#b8e0a0" stroke={stroke} strokeWidth="2"/><path d="M70 139 L76 146 L82 139 L88 146 L94 139" fill="none" stroke="#4b9b69" strokeWidth="3"/></>}
    {/* Neck and oversized face */}
    <path d="M69 91 H91 L94 117 Q80 127 66 117Z" fill={a.skinColor} stroke={stroke} strokeWidth="3"/>
    <path d={face === "square" ? "M48 48 Q48 25 80 25 Q112 25 112 48 L108 84 Q103 108 80 108 Q57 108 52 84Z" : face === "oval" ? "M80 23 Q111 23 108 64 Q106 105 80 108 Q54 105 52 64 Q49 23 80 23Z" : "M80 23 Q113 23 111 62 Q109 107 80 108 Q51 107 49 62 Q47 23 80 23Z"} fill={a.skinColor} stroke={stroke} strokeWidth="4"/>
    {/* Ears and cheek blush */}
    <ellipse cx="49" cy="68" rx="8" ry="12" fill={a.skinColor} stroke={stroke} strokeWidth="3"/><ellipse cx="111" cy="68" rx="8" ry="12" fill={a.skinColor} stroke={stroke} strokeWidth="3"/>
    <ellipse cx="62" cy="83" rx="8" ry="4" fill="#f27e83" opacity=".42"/><ellipse cx="98" cy="83" rx="8" ry="4" fill="#f27e83" opacity=".42"/>
    {/* Hairline and fringe */}
    {hair !== "bald" && <path d={hairFront} fill={a.hairColor} stroke={stroke} strokeWidth="4" strokeLinejoin="round"/>}
    {/* Eyebrows */}
    <path d="M61 62 Q69 56 76 62 M84 62 Q92 56 99 62" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round"/>
    {/* Expression options */}
    {face === "sleepy" ? <><path d="M61 73 Q69 79 77 73 M84 73 Q92 79 99 73" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round"/><path d="M73 91 Q80 94 87 91" fill="none" stroke="#9c3f45" strokeWidth="3"/></>
      : face === "shocked" ? <><ellipse cx="69" cy="73" rx="6" ry="8" fill="#fff"/><ellipse cx="91" cy="73" rx="6" ry="8" fill="#fff"/><circle cx="70" cy="74" r="3" fill={stroke}/><circle cx="92" cy="74" r="3" fill={stroke}/><ellipse cx="80" cy="94" rx="5" ry="7" fill="#8d3546"/></>
      : face === "wink" ? <><path d="M61 74 Q69 68 77 74" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round"/><ellipse cx="91" cy="73" rx="4" ry="6" fill={stroke}/><path d="M72 91 Q82 100 92 88" fill="none" stroke="#9c3f45" strokeWidth="3.5" strokeLinecap="round"/></>
      : <><ellipse cx="69" cy="73" rx="5" ry="7" fill="#fff"/><ellipse cx="91" cy="73" rx="5" ry="7" fill="#fff"/><ellipse cx="70" cy="74" rx="2.7" ry="4" fill={stroke}/><ellipse cx="92" cy="74" rx="2.7" ry="4" fill={stroke}/>{face === "glasses" && <><circle cx="69" cy="73" r="11" fill="none" stroke={stroke} strokeWidth="3"/><circle cx="91" cy="73" r="11" fill="none" stroke={stroke} strokeWidth="3"/><path d="M80 72 H80" stroke={stroke} strokeWidth="3"/></>}<path d={face === "serious" ? "M72 94 H88" : face === "smile" ? "M68 88 Q80 105 92 88" : "M72 91 Q80 98 88 91"} fill="none" stroke="#9c3f45" strokeWidth="3.5" strokeLinecap="round"/></>}
    {face === "freckles" && <g fill="#9b5944"><circle cx="59" cy="84" r="2"/><circle cx="65" cy="88" r="2"/><circle cx="101" cy="84" r="2"/><circle cx="95" cy="88" r="2"/></g>}
    {/* Silly accessories */}
    {accessory === "cap" && <><path d="M43 43 Q45 13 80 15 Q115 13 117 43 Q83 34 43 43Z" fill={a.topColor} stroke={stroke} strokeWidth="4"/><path d="M42 42 Q80 35 124 46 Q109 56 80 49Z" fill="#ffdf65" stroke={stroke} strokeWidth="3"/></>}
    {accessory === "crown" && <><path d="M53 36 L48 12 L68 27 L80 5 L92 27 L112 12 L107 38Z" fill="#ffcf45" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round"/><path d="M55 34 H105" stroke="#fff4bd" strokeWidth="3"/></>}
    {accessory === "headphones" && <><path d="M43 68 V54 Q43 19 80 19 Q117 19 117 54 V68" fill="none" stroke="#ef6a69" strokeWidth="8"/><rect x="36" y="59" width="15" height="27" rx="6" fill="#ffcf45" stroke={stroke} strokeWidth="3"/><rect x="109" y="59" width="15" height="27" rx="6" fill="#ffcf45" stroke={stroke} strokeWidth="3"/></>}
    {accessory === "flower" && <><path d="M103 28 Q112 16 120 28 Q132 33 120 42 Q117 55 106 46 Q94 48 98 36 Q94 27 103 28Z" fill="#ff8fb3" stroke={stroke} strokeWidth="2.5"/><circle cx="110" cy="36" r="5" fill="#ffdf65" stroke={stroke} strokeWidth="2"/></>}
    {accessory === "eyepatch" && <><path d="M81 69 Q94 56 106 69 L103 83 Q92 91 82 81Z" fill="#29223f" stroke="#29223f" strokeWidth="2"/><path d="M79 69 L105 63" stroke="#29223f" strokeWidth="2.5"/></>}
    {accessory === "mustache" && <path d="M80 91 Q70 82 64 90 Q65 103 78 99 L80 95 L82 99 Q95 103 96 90 Q90 82 80 91Z" fill="#513323" stroke={stroke} strokeWidth="2"/>}
  </svg>;
}
type Player = { id: string; name: string; score: number; host: boolean; guessed?: boolean; avatar?: Avatar };
type Message = { name: string; text: string; system?: boolean; correct?: boolean; private?: boolean };
type Point = { x: number; y: number };
type Stroke = { id: string; from: Point; to: Point; color: string; width: number; kind?: "line" | "fill" };
type GameState = {
  phase: "lobby" | "playing" | "roundEnd" | "gameEnd";
  drawerId?: string;
  drawerName?: string;
  maskedWord?: string;
  duration?: number;
  round?: number;
  totalRounds?: number;
  hint?: string;
  guessedCount?: number;
};

let socket: Socket;
let soundEnabled = true;
function playTone(freq: number, duration = 0.12) {
  try { const Ctx = window.AudioContext || (window as any).webkitAudioContext; const c = new Ctx(); const o = c.createOscillator(); const g = c.createGain(); o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(0.08,c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+duration); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime+duration); window.setTimeout(()=>c.close(),400); } catch {}
}

export default function App() {
  const [connected, setConnected] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<Avatar>({ face: "smile", hair: "curls", top: "hoodie", accessory: "none", skinColor: "#f2bd91", hairColor: "#513323", topColor: "#ff684f" });
  const [turnIntro, setTurnIntro] = useState<{ drawerName: string; word?: string } | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [host, setHost] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [notice, setNotice] = useState("Create a room or join your friends.");
  const [wordCount, setWordCount] = useState(0);
  const [game, setGame] = useState<GameState>({ phase: "lobby" });
  const [secretWord, setSecretWord] = useState("");
  const [isDrawer, setIsDrawer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [color, setColor] = useState("#242833");
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState<"brush" | "eraser" | "fill">("brush");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [rounds, setRounds] = useState(2);
  const [roundSeconds, setRoundSeconds] = useState(80);
  const [showRules, setShowRules] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);
  const currentStrokeId = useRef("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [guessResult, setGuessResult] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    socket = io(SERVER_URL, { transports: ["websocket", "polling"] });
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => { setConnected(false); setNotice("Connection lost. Reconnecting…"); });
    socket.on("room:update", (data) => {
      setPlayers(data.players);
      setHost(data.hostId === socket.id);
    });
    socket.on("room:joined", (data) => {
      setRoomCode(data.code);
      setPlayers(data.players);
      setHost(data.hostId === socket.id);
      setStrokes(data.strokes || []);
      setMessages(data.messages || []);
      setNotice("Room ready. Share the invite code with your friends.");
    });
    socket.on("room:state", (data) => {
      setPlayers(data.players || []);
      setHost(data.hostId === socket.id);
      setWordCount(data.wordCount || 0);
      setGame(data.game || { phase: "lobby" });
      setStrokes(data.strokes || []);
    });
    socket.on("game:state", (data: GameState) => {
      setGame(data);
      setTimeLeft(data.duration || 0);
      setIsDrawer(data.drawerId === socket.id);
      setSecretWord("");
      setGuessResult("");
      if (data.phase === "playing") { setNotice("Round in progress."); if (soundEnabled) { playTone(520); playTone(780); } }
    });
    socket.on("game:word", (word: string) => setSecretWord(word));
    socket.on("turn:intro", (data: { drawerName: string; word?: string }) => setTurnIntro(data));
    socket.on("turn:ready", () => setTurnIntro(null));
    socket.on("game:no-guesses", () => { if (soundEnabled) playSadHorn(); });
    socket.on("game:tick", (seconds: number) => setTimeLeft(seconds));
    socket.on("game:hint", (hint: string) => setGame(g => ({ ...g, hint })));
    socket.on("game:ended", (data) => {
      setGame({ phase: "gameEnd", round: data?.round, totalRounds: data?.totalRounds }); setShowLeaderboard(true);
      setIsDrawer(false);
      setSecretWord("");
    });
    socket.on("chat:message", (message: Message) => { setMessages(v => [...v, message].slice(-150)); if (soundEnabled && message.system) playTone(680); });
    socket.on("chat:private", (message: Message) => setMessages(v => [...v, { ...message, private: true }].slice(-150)));
    socket.on("draw:stroke", (stroke: Stroke) => {
      setStrokes(v => [...v, stroke].slice(-2500));
      renderStroke(stroke);
    });
    socket.on("draw:undo", (list: Stroke[]) => { setStrokes(list); redraw(list); });
    socket.on("draw:clear", () => { setStrokes([]); clearCanvas(); });
    socket.on("guess:result", (result: { correct: boolean; message: string }) => {
      setGuessResult(result.message);
      if (soundEnabled && result.correct) playClap();
    });
    socket.on("error:message", (message: string) => setNotice(message));
    socket.on("room:closed", () => {
      setNotice("The room was closed by the host.");
      resetRoom();
    });
    socket.on("room:rejoined", (data) => {
      setRoomCode(data.code); setPlayers(data.players); setHost(data.hostId === socket.id);
      setStrokes(data.strokes || []); setMessages(data.messages || []);
      setGame(data.game || { phase: "lobby" });
      setNotice("Reconnected to your room.");
    });
    return () => { socket.disconnect(); };
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { redraw(strokes); }, [strokes]);

  const sortedPlayers = useMemo(() => [...players].sort((a,b) => b.score - a.score), [players]);
  const canStart = host && players.length >= 2 && players.length <= 10 && wordCount >= 10;
  const gameActive = game.phase === "playing" || game.phase === "roundEnd";

  function resetRoom() {
    setRoomCode(""); setPlayers([]); setMessages([]); setGame({ phase: "lobby" });
    setIsDrawer(false); setSecretWord(""); setStrokes([]); setWordCount(0); setHost(false);
    clearCanvas();
  }
  function clearCanvas() {
    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }
  function renderStroke(stroke: Stroke) {
    if (stroke.kind === "fill") { floodFill(stroke.from, stroke.color); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(stroke.from.x, stroke.from.y);
    ctx.lineTo(stroke.to.x, stroke.to.y);
    ctx.stroke();
    ctx.restore();
  }

  function floodFill(point: Point, fillColor: string) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = image.data, w = canvas.width, h = canvas.height;
    const x = Math.max(0, Math.min(w - 1, Math.floor(point.x))), y = Math.max(0, Math.min(h - 1, Math.floor(point.y)));
    const i0 = (y * w + x) * 4;
    const target = d[i0 + 3] === 0 ? [255, 255, 255] : [d[i0], d[i0 + 1], d[i0 + 2]];
    const hex = fillColor.slice(1), fill = [parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
    if (target.every((v,i) => v === fill[i])) return;
    const seen = new Uint8Array(w*h), stack = [y*w+x];
    while (stack.length) {
      const p = stack.pop(); if (p === undefined || seen[p]) continue; seen[p] = 1;
      const i = p*4, rgb = d[i+3] === 0 ? [255,255,255] : [d[i],d[i+1],d[i+2]];
      if (Math.abs(rgb[0]-target[0])>35 || Math.abs(rgb[1]-target[1])>35 || Math.abs(rgb[2]-target[2])>35) continue;
      d[i]=fill[0]; d[i+1]=fill[1]; d[i+2]=fill[2]; d[i+3]=255;
      const px=p%w, py=Math.floor(p/w);
      if(px>0) stack.push(p-1); if(px<w-1) stack.push(p+1); if(py>0) stack.push(p-w); if(py<h-1) stack.push(p+w);
    }
    ctx.putImageData(image,0,0);
  }

  function redraw(list: Stroke[]) {
    clearCanvas();
    list.forEach(renderStroke);
  }
  function playSadHorn() {
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext, c = new Ctx();
      [392,370,349,262].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type="sawtooth";o.frequency.value=f;g.gain.setValueAtTime(0.0001,c.currentTime+i*0.24);g.gain.exponentialRampToValueAtTime(0.12,c.currentTime+i*0.24+0.03);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+i*0.24+0.22);o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*0.24);o.stop(c.currentTime+i*0.24+0.23);});
      window.setTimeout(()=>c.close(),1400);
    } catch {}
  }
  function playClap() {
    try {
      const Ctx=window.AudioContext||(window as any).webkitAudioContext,c=new Ctx();
      for(let i=0;i<3;i++){const n=Math.floor(c.sampleRate*0.11),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let j=0;j<n;j++)d[j]=(Math.random()*2-1)*(1-j/n);const src=c.createBufferSource(),g=c.createGain();src.buffer=b;g.gain.value=0.22;src.connect(g);g.connect(c.destination);src.start(c.currentTime+i*0.13);}
      window.setTimeout(()=>c.close(),700);
    } catch {}
  }
  function createRoom() {
    if (!name.trim()) return setNotice("Enter a nickname first.");
    socket.emit("room:create", { name: name.trim(), avatar }, (res: any) => {
      if (res?.error) setNotice(res.error);
      else {
        setRoomCode(res.code); setPlayers(res.players); setHost(true);
        setNotice("Room created. Invite 1–9 friends to join.");
      }
    });
  }
  function joinRoom() {
    if (!name.trim() || !joinCode.trim()) return setNotice("Enter your nickname and room code.");
    socket.emit("room:join", { name: name.trim(), code: joinCode.trim().toUpperCase(), avatar }, (res: any) => {
      if (res?.error) setNotice(res.error);
      else { setRoomCode(res.code); setPlayers(res.players); setHost(false); setNotice("You joined the room."); }
    });
  }
  function copyCode() {
    navigator.clipboard?.writeText(roomCode).then(() => setNotice("Invite code copied!"))
      .catch(() => setNotice(`Share this code: ${roomCode}`));
  }
  function parseWordFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || "");
      const entries = raw.split(/\r?\n/).map(line => {
        const trimmed = line.trim();
        if (!trimmed) return "";
        if (file.name.toLowerCase().endsWith(".csv")) {
          const first = trimmed.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)[0].trim();
          return first.replace(/^"(.*)"$/, "$1").trim();
        }
        return trimmed;
      }).filter(Boolean);
      socket.emit("words:set", { words: entries }, (res: any) => {
        if (res?.error) setNotice(res.error);
        else { setWordCount(res.count); setNotice(`${res.count} unique words loaded.`); }
      });
    };
    reader.readAsText(file);
  }
  function startGame() {
    socket.emit("game:start", { rounds, roundSeconds }, (res: any) => {
      if (res?.error) setNotice(res.error);
      else setNotice("Game starting…");
    });
  }
  function sendChat(event: React.FormEvent) {
    event.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    socket.emit("chat:send", { text });
    setChatInput("");
  }
  function getPoint(event: React.PointerEvent<HTMLCanvasElement>): Point {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();

    // The canvas uses object-fit: contain inside a responsive frame.
    // Map pointer coordinates to the actual rendered canvas content,
    // excluding any letterboxed space around it.
    const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
    const renderedWidth = canvas.width * scale;
    const renderedHeight = canvas.height * scale;
    const offsetX = (rect.width - renderedWidth) / 2;
    const offsetY = (rect.height - renderedHeight) / 2;

    return {
      x: Math.max(0, Math.min(canvas.width, (event.clientX - rect.left - offsetX) / scale)),
      y: Math.max(0, Math.min(canvas.height, (event.clientY - rect.top - offsetY) / scale))
    };
  }
  function onPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawer || game.phase !== "playing") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === "fill") { const point=getPoint(event); const action: Stroke={id:"fill-"+socket.id+"-"+Date.now(),from:point,to:point,color,width:1,kind:"fill"}; renderStroke(action); setStrokes(v=>[...v,action].slice(-2500)); socket.emit("draw:stroke",action); return; }
    drawingRef.current = true;
    lastPointRef.current = getPoint(event);
    currentStrokeId.current = `${socket.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
  function onPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !lastPointRef.current) return;
    const next = getPoint(event);
    const stroke: Stroke = {
      id: currentStrokeId.current,
      from: lastPointRef.current,
      to: next,
      color: tool === "eraser" ? "#ffffff" : color,
      width: tool === "eraser" ? brushSize * 4 : brushSize
    };
    renderStroke(stroke);
    setStrokes(v => [...v, stroke].slice(-2500));
    socket.emit("draw:stroke", stroke);
    lastPointRef.current = next;
  }
  function onPointerUp() { drawingRef.current = false; lastPointRef.current = null; }
  function clearBoard() { socket.emit("draw:clear"); }
  function undoStroke() {
    if (!isDrawer || game.phase !== "playing") return;
    socket.emit("draw:undo", (result: any) => {
      if (result?.strokes) setStrokes(result.strokes);
      else if (result?.error) setNotice(result.error);
    });
  }
  function leaveRoom() {
    socket.emit("room:leave");
    resetRoom();
  }

  if (!roomCode) return (
    <main className="landing">
      <nav className="landing-nav"><div className="brand"><div className="brand-mark">✎</div><span>draw<span>party</span></span></div><div className={`connection ${connected ? "online" : ""}`}><i />{connected ? "Server connected" : "Connecting…"}</div></nav>
      <section className="hero">
        <div className="eyebrow"><Sparkles size={13}/> YOUR PRIVATE GAME NIGHT</div>
        <h1>Draw badly.<br/><em>Laugh loudly.</em></h1>
        <p className="hero-copy">A little drawing, a little guessing, and a lot of questionable artistic talent. Just you and your people.</p>
        <div className="entry-card">
          <label htmlFor="nickname">YOUR NICKNAME</label>
          <input id="nickname" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Van Gogh-ish" maxLength={18} onKeyDown={e=>e.key==="Enter"&&createRoom()}/>
          <div className="avatar-builder">
            <div className="avatar-preview"><AvatarSprite avatar={avatar}/></div>
            <div className="avatar-controls"><label>BUILD YOUR CHARACTER</label>
              <div className="avatar-fields">
                <select aria-label="Expression" value={avatar.face} onChange={e=>setAvatar(v=>({...v,face:e.target.value}))}>{[{v:"round",t:"Happy"},{v:"oval",t:"Oval"},{v:"square",t:"Square jaw"},{v:"wink",t:"Wink"},{v:"glasses",t:"Glasses"},{v:"freckles",t:"Freckles"},{v:"smile",t:"Big grin"},{v:"serious",t:"Serious"},{v:"sleepy",t:"Sleepy"},{v:"shocked",t:"Shocked"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
                <select aria-label="Hair style" value={avatar.hair} onChange={e=>setAvatar(v=>({...v,hair:e.target.value}))}>{[{v:"crop",t:"Classic"},{v:"long",t:"Long"},{v:"curls",t:"Curly"},{v:"spikes",t:"Spiky"},{v:"bob",t:"Bob"},{v:"ponytail",t:"Ponytail"},{v:"afro",t:"Big afro"},{v:"mohawk",t:"Mohawk"},{v:"bald",t:"Bald"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
                <select aria-label="Outfit" value={avatar.top} onChange={e=>setAvatar(v=>({...v,top:e.target.value}))}>{[{v:"hoodie",t:"Hoodie"},{v:"tee",t:"Graphic tee"},{v:"overalls",t:"Overalls"},{v:"suit",t:"Fancy suit"},{v:"dress",t:"Dress"},{v:"wizard",t:"Wizard"},{v:"astronaut",t:"Astronaut"},{v:"dino",t:"Dino suit"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
                <select aria-label="Accessory" value={avatar.accessory || "none"} onChange={e=>setAvatar(v=>({...v,accessory:e.target.value}))}>{[{v:"none",t:"No accessory"},{v:"cap",t:"Cap"},{v:"crown",t:"Crown"},{v:"headphones",t:"Headphones"},{v:"flower",t:"Flower"},{v:"eyepatch",t:"Eyepatch"},{v:"mustache",t:"Mustache"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
              </div>
              <div className="avatar-colors"><label>Skin <input type="color" value={avatar.skinColor} onChange={e=>setAvatar(v=>({...v,skinColor:e.target.value}))}/></label><label>Hair <input type="color" value={avatar.hairColor} onChange={e=>setAvatar(v=>({...v,hairColor:e.target.value}))}/></label><label>Outfit <input type="color" value={avatar.topColor} onChange={e=>setAvatar(v=>({...v,topColor:e.target.value}))}/></label></div>
            </div>
          </div>
          <button className="primary-button" onClick={createRoom} disabled={!connected}><DoorOpen size={17}/> Create a private room</button>
          <div className="separator"><span>OR JOIN WITH A CODE</span></div>
          <div className="join-row"><input value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="ABCDE" maxLength={5} onKeyDown={e=>e.key==="Enter"&&joinRoom()}/><button className="secondary-button" onClick={joinRoom} disabled={!connected}>Join room</button></div>
          <p className="notice">{notice}</p>
        </div>
        <div className="feature-strip"><span><Users size={15}/> 2–10 players</span><span><Upload size={15}/> Your own words</span><span><Sparkles size={15}/> No repeats per cycle</span></div>
      </section>
      <footer>DRAW PARTY <span>·</span> MADE FOR FRIENDS</footer>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand compact"><div className="brand-mark">✎</div><span>draw<span>party</span></span></div>
        <div className="room-code"><span>ROOM CODE</span><b>{roomCode}</b><button onClick={copyCode} title="Copy invite code"><Copy size={14}/></button></div>
        <div className="top-actions"><span className={`connection ${connected ? "online" : ""}`}><i/>{connected ? "Connected" : "Reconnecting"}</span><button className="leave-button" onClick={leaveRoom}><LogOut size={15}/> Leave</button></div>
      </header>

      <div className="main-grid">
        <section className="game-column">
          <div className="round-bar">
            <div className="turn-info"><span className="live-dot"/>{game.phase === "playing" ? <><b>{game.drawerName}</b> is drawing</> : game.phase === "gameEnd" ? "Game complete" : "Waiting room"}</div>
            <div className="round-center">{game.phase === "playing" ? `ROUND ${game.round || 1} / ${game.totalRounds || rounds}` : "DRAW PARTY"}</div>
            <div className="timer"><Clock3 size={15}/>{game.phase === "playing" ? `0:${String(timeLeft).padStart(2,"0")}` : "--:--"}</div>
          </div>
          <div className="word-display">
            <span>{isDrawer ? "YOUR WORD" : "GUESS THE WORD"}</span>
            <strong>{isDrawer ? secretWord || "…" : game.maskedWord || "Waiting for the game to start"}</strong>
            {game.hint && !isDrawer && <small>Hint: {game.hint}</small>}
            {game.guessedCount !== undefined && <small>{game.guessedCount} guessed correctly</small>}
          </div>
          <div className="canvas-frame">
            <canvas ref={canvasRef} width={1000} height={620} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}/>
            {!gameActive && <div className="canvas-overlay"><div className="overlay-icon">✎</div><b>{game.phase === "gameEnd" ? "That's a wrap!" : "The canvas is yours"}</b><span>{game.phase === "gameEnd" ? "Check the final leaderboard." : "The artist's masterpiece will appear here."}</span></div>}
          </div>
          {isDrawer && game.phase === "playing" && <div className="drawing-tools">
            <button className={tool==="brush"?"active":""} onClick={()=>setTool("brush")} title="Brush"><Brush size={17}/></button>
            <button className={tool==="eraser"?"active":""} onClick={()=>setTool("eraser")} title="Eraser"><Eraser size={17}/></button><button className={tool==="fill"?"active":""} onClick={()=>setTool("fill")} title="Fill bucket">🪣</button>
            <div className="color-palette">{["#242833","#e74c3c","#ff8c42","#f1c40f","#2ecc71","#1abc9c","#3498db","#6c5ce7","#e84393","#8e5a2a","#ffffff"].map(c=><button key={c} type="button" title={c} aria-label={c} className={color===c?"selected":""} style={{backgroundColor:c}} onClick={()=>setColor(c)}/>)}</div><input type="color" value={color} onChange={e=>setColor(e.target.value)} title="Custom pen color"/>
            <div className="size-control"><span>SIZE</span><input type="range" min="2" max="18" value={brushSize} onChange={e=>setBrushSize(Number(e.target.value))}/></div>
            <button onClick={undoStroke} title="Undo last stroke"><RotateCcw size={16}/></button>
            <button onClick={clearBoard} title="Clear canvas"><Trash2 size={16}/></button>
          </div>}
          <div className="notice-bar">{guessResult || notice}</div>
        </section>

        <aside className="side-column">
          <section className="side-card players-card">
            <div className="section-heading"><h2><Users size={16}/> Players</h2><span>{players.length}/10</span></div>
            <div className="player-list">{sortedPlayers.map((p,index)=><div className="player-row" key={p.id}>
              <div className="player-avatar custom-player-avatar"><AvatarSprite avatar={p.avatar}/></div>
              <div className="player-name">{p.name}{p.host && <small>HOST</small>}{p.id===game.drawerId && <Pencil size={12} className="artist-icon"/>}</div>
              <b className="player-score">{p.score}</b>
            </div>)}</div>
            {players.length < 2 && <p className="muted-small">Need {2-players.length} more player{2-players.length===1?"":"s"} to start.</p>}
          </section>

          {host && (
          <section className="side-card words-card">
            <div className="section-heading"><h2><Upload size={16}/> Word list</h2><span>{wordCount || "—"} words</span></div>
            {host ? <>
              <button className="upload-button" onClick={()=>fileInputRef.current?.click()} disabled={game.phase==="playing"}><Upload size={15}/> Upload TXT / CSV</button>
              <input ref={fileInputRef} type="file" accept=".txt,.csv,text/plain,text/csv" hidden onChange={e=>{if(e.target.files?.[0])parseWordFile(e.target.files[0]);e.currentTarget.value="";}}/>
              <p className="helper-text">One word or phrase per line. At least 10 unique words.</p>
              <div className="settings-row"><label>Rounds</label><select value={rounds} onChange={e=>setRounds(Number(e.target.value))} disabled={game.phase==="playing"}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option></select></div>
              <div className="settings-row"><label>Drawing time</label><select value={roundSeconds} onChange={e=>setRoundSeconds(Number(e.target.value))} disabled={game.phase==="playing"}><option value={45}>45 seconds</option><option value={60}>60 seconds</option><option value={80}>80 seconds</option><option value={100}>100 seconds</option><option value={120}>120 seconds</option></select></div>
              <button className="primary-button start-button" onClick={startGame} disabled={!canStart || game.phase==="playing"}>{game.phase==="gameEnd" ? "Play again" : "Start game"} <Sparkles size={15}/></button>
            </> : <p className="helper-text">The host manages the word list and game settings.</p>}
          </section>
          )}


          <section className="side-card chat-card">
            <div className="section-heading"><h2>💬 Doodle gossip</h2><div className="chat-heading-actions"><span>LIVE</span><button className="sound-toggle" type="button" onClick={()=>{soundEnabled=!soundEnabled;setSoundOn(soundEnabled);}} title={soundOn?"Mute sound effects":"Enable sound effects"}>{soundOn?<Volume2 size={17}/>:<VolumeX size={17}/>}</button></div></div>
            {isDrawer && game.phase === "playing" && <div className="private-chat-note">🤫 Your messages are private — only you can see them while you draw!</div>}
            <div className="message-list">{messages.map((m,i)=><div key={i} className={`message ${m.system?"system":""} ${m.correct?"correct":""} ${m.private?"private-message":""}`}><b>{m.name}</b><span>{m.text}</span></div>)}<div ref={messagesEndRef}/></div>
            <form className="chat-form" onSubmit={sendChat}><input value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder={isDrawer && game.phase === "playing" ? "Whisper to yourself…" : "Type your guess…"} maxLength={100}/><button aria-label="Send"><Send size={16}/></button></form>
          </section>
        </aside>
      </div>
      {turnIntro && <div className="turn-intro-backdrop"><section className="turn-intro-card"><small>NEXT ARTIST</small><h2>{turnIntro.drawerName} is going to draw!</h2>{turnIntro.word && <><p>Your secret word is</p><strong>{turnIntro.word}</strong></>}</section></div>}
      {showLeaderboard && game.phase === "gameEnd" && <div className="leaderboard-backdrop"><section className="leaderboard-modal"><h2>🏆 THE DOODLE CHAMPIONS!</h2><p>Final scores are in!</p>{sortedPlayers.map((p,i)=><div className="leaderboard-row" key={p.id}><b>{["🥇","🥈","🥉"][i]||("#"+(i+1))}</b><span className="leaderboard-avatar"><AvatarSprite avatar={p.avatar}/></span><strong>{p.name}</strong><b>{p.score} pts</b></div>)}<button className="primary-button" onClick={()=>setShowLeaderboard(false)}>Back to the party</button></section></div>}<footer className="game-footer">DRAW PARTY <span>·</span> PRIVATE GAME NIGHT</footer>
    </main>
  );
}