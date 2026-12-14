import { useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  Brush, Eraser, Users, Copy, Send, Upload, LogOut, RotateCcw,
  Trash2, Trophy, Clock3, Sparkles, Crown, Pencil, DoorOpen, Volume2, VolumeX
} from "lucide-react";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

type Avatar = { face: string; hair: string; top: string; skinColor: string; hairColor: string; topColor: string };

function AvatarSprite({ avatar, className = "" }: { avatar?: Avatar; className?: string }) {
  const a = avatar || { face: "round", hair: "crop", top: "shirt", skinColor: "#f2bd91", hairColor: "#513323", topColor: "#ff684f" };
  const facePath = a.face === "oval" ? "M50 28 C34 28 29 42 31 58 C33 76 41 84 50 84 C59 84 67 76 69 58 C71 42 66 28 50 28Z" : a.face === "square" ? "M31 36 Q31 29 40 29 H60 Q69 29 69 38 L67 65 Q64 82 50 84 Q36 82 33 65Z" : "M50 27 C35 27 29 39 30 55 C30 73 39 84 50 84 C61 84 70 73 70 55 C71 39 65 27 50 27Z";
  const hairBack = a.hair === "long" || a.hair === "bob" ? "M27 48 Q22 14 50 14 Q79 14 73 49 L75 91 L64 91 L65 57 L35 57 L35 91 L25 91Z" : a.hair === "curly" ? "M27 48 Q18 18 37 19 Q41 5 54 16 Q72 8 75 30 Q82 42 70 55 L30 55Z" : a.hair === "spiky" ? "M28 48 L24 29 L39 35 L37 13 L51 30 L61 12 L63 34 L79 25 L71 53 L30 55Z" : a.hair === "bun" ? "M29 48 Q24 19 50 20 Q76 19 71 49 L70 61 L30 61Z M61 17 C60 5 77 5 79 17 C80 29 65 31 61 17" : "M28 49 Q25 20 50 20 Q75 20 72 49 L66 43 Q50 34 34 45Z";
  const fringe = a.hair === "long" ? "M29 42 Q32 13 51 18 Q70 17 72 43 Q59 33 51 34 Q40 34 29 42Z" : a.hair === "curly" ? "M29 43 Q25 23 39 26 Q43 11 53 25 Q67 13 72 38 Q61 32 55 36 Q42 29 29 43Z" : a.hair === "spiky" ? "M28 42 L27 24 L40 33 L43 14 L53 32 L66 17 L69 43Z" : "M29 42 Q32 18 51 19 Q69 18 72 42 Q61 32 51 35 Q39 33 29 42Z";
  const topPath = a.top === "tank"
    ? "M36 84 L45 84 L50 94 L55 84 L64 84 L68 91 L65 119 H35 L32 91Z"
    : a.top === "suit"
    ? "M25 91 L38 83 L44 91 L50 85 L56 91 L62 83 L75 91 L81 121 H19Z"
    : a.top === "gown"
    ? "M38 84 L45 84 L50 94 L55 84 L62 84 L67 92 L91 121 H9 L33 92Z"
    : a.top === "frock"
    ? "M38 84 L45 84 L50 94 L55 84 L62 84 L69 92 L86 121 H14 L31 92Z"
    : a.top === "armor"
    ? "M23 91 L34 82 L44 87 L50 83 L56 87 L66 82 L77 91 L82 121 H18Z"
    : "M24 91 L33 84 L42 84 L50 94 L58 84 L67 84 L76 91 L83 121 H17Z";
  return <svg className={`avatar-sprite ${className}`} viewBox="0 0 100 122" role="img" aria-label="Custom cartoon avatar">
    <path d={topPath} fill={a.topColor} stroke="#29223f" strokeWidth="2.5" strokeLinejoin="round"/>
    {a.top === "tank" && <><path d="M38 85 L44 85 L49 95 L44 97Z" fill={a.topColor} stroke="#29223f" strokeWidth="1.5"/><path d="M62 85 L56 85 L51 95 L56 97Z" fill={a.topColor} stroke="#29223f" strokeWidth="1.5"/><path d="M35 101 H65" stroke="#29223f" strokeWidth="1.5"/></>}
    {a.top === "shirt" && <><path d="M24 91 L33 84 L42 84 L50 94 L58 84 L67 84 L76 91 L68 104 L64 95 L64 119 H36 L36 95 L32 104Z" fill={a.topColor} stroke="#29223f" strokeWidth="1.5"/><path d="M45 89 L50 96 L55 89" fill="none" stroke="#29223f" strokeWidth="1.5"/></>}
    {a.top === "suit" && <><path d="M42 84 L50 96 L43 119 L29 92Z" fill="#fff8df" stroke="#29223f" strokeWidth="1.5"/><path d="M58 84 L50 96 L57 119 L71 92Z" fill="#fff8df" stroke="#29223f" strokeWidth="1.5"/><path d="M47 97 L53 97 L55 109 L50 115 L45 109Z" fill="#c83e4d" stroke="#29223f" strokeWidth="1"/></>}
    {a.top === "gown" && <><path d="M35 91 Q50 98 65 91 L91 121 H9Z" fill={a.topColor} stroke="#29223f" strokeWidth="2"/><path d="M50 98 V119" stroke="#fff8df" strokeWidth="1.5" opacity=".8"/></>}
    {a.top === "frock" && <><path d="M34 92 Q50 100 66 92 L86 121 H14Z" fill={a.topColor} stroke="#29223f" strokeWidth="2"/><path d="M24 109 Q50 115 76 109" fill="none" stroke="#fff8df" strokeWidth="2"/></>}
    {a.top === "armor" && <><path d="M24 91 L34 83 L43 88 L50 84 L57 88 L66 83 L76 91 L68 104 L64 96 L62 120 H38 L36 96 L32 104Z" fill={a.topColor} stroke="#29223f" strokeWidth="2"/><path d="M34 85 L23 87 L17 97 L29 103 L39 94Z M66 85 L77 87 L83 97 L71 103 L61 94Z" fill="#9aa7b7" stroke="#29223f" strokeWidth="2"/><path d="M50 91 L61 101 L57 117 H43 L39 101Z" fill="#c5d0dc" stroke="#29223f" strokeWidth="2"/><path d="M50 93 V115 M43 101 H57" stroke="#657386" strokeWidth="1.5"/><path d="M39 88 L50 95 L61 88" fill="none" stroke="#e9f0f6" strokeWidth="2"/></>}
    <path d="M43 75 L57 75 L58 91 Q50 98 42 91Z" fill={a.skinColor} stroke="#29223f" strokeWidth="2"/>
    <path d={hairBack} fill={a.hairColor} stroke="#29223f" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d={facePath} fill={a.skinColor} stroke="#29223f" strokeWidth="2.5"/>
    <path d={fringe} fill={a.hairColor} stroke="#29223f" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M39 54 Q43 51 46 54" fill="none" stroke="#29223f" strokeWidth="2" strokeLinecap="round"/><path d="M55 54 Q59 51 62 54" fill="none" stroke="#29223f" strokeWidth="2" strokeLinecap="round"/>
    {a.face === "wink" ? <><path d="M38 62 Q42 58 46 62" fill="none" stroke="#29223f" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="59" cy="61" rx="2.5" ry="4" fill="#29223f"/></> : a.face === "glasses" ? <><circle cx="42" cy="62" r="7" fill="none" stroke="#29223f" strokeWidth="2"/><circle cx="59" cy="62" r="7" fill="none" stroke="#29223f" strokeWidth="2"/><path d="M49 62 H52" stroke="#29223f" strokeWidth="2"/></> : <><ellipse cx="42" cy="62" rx="2.5" ry="4" fill="#29223f"/><ellipse cx="59" cy="62" rx="2.5" ry="4" fill="#29223f"/></>}
    <path d={a.face === "smile" ? "M42 71 Q50 82 59 71" : a.face === "serious" ? "M44 74 H57" : "M44 72 Q50 78 56 72"} fill="none" stroke="#9c3f45" strokeWidth="2.5" strokeLinecap="round"/>
    {a.face === "freckles" && <g fill="#a85f4c"><circle cx="35" cy="68" r="1.2"/><circle cx="39" cy="71" r="1.2"/><circle cx="65" cy="68" r="1.2"/><circle cx="61" cy="71" r="1.2"/></g>}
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
  const [avatar, setAvatar] = useState<Avatar>({ face: "round", hair: "crop", top: "shirt", skinColor: "#f2bd91", hairColor: "#513323", topColor: "#ff684f" });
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
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (event.currentTarget.width / rect.width),
      y: (event.clientY - rect.top) * (event.currentTarget.height / rect.height)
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
  function undoStroke() { socket.emit("draw:undo"); }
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
                <select aria-label="Face style" value={avatar.face} onChange={e=>setAvatar(v=>({...v,face:e.target.value}))}>{[{v:"round",t:"Round face"},{v:"oval",t:"Oval face"},{v:"square",t:"Square face"},{v:"wink",t:"Wink"},{v:"glasses",t:"Glasses"},{v:"freckles",t:"Freckles"},{v:"smile",t:"Big smile"},{v:"serious",t:"Serious"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
                <select aria-label="Hair style" value={avatar.hair} onChange={e=>setAvatar(v=>({...v,hair:e.target.value}))}>{[{v:"crop",t:"Short"},{v:"long",t:"Long"},{v:"curly",t:"Curly"},{v:"spiky",t:"Spiky"},{v:"bob",t:"Bob"},{v:"bun",t:"Bun"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
                <select aria-label="Outfit" value={avatar.top} onChange={e=>setAvatar(v=>({...v,top:e.target.value}))}>{[{v:"tank",t:"Tank top"},{v:"shirt",t:"T-shirt"},{v:"suit",t:"Suit"},{v:"gown",t:"Gown"},{v:"frock",t:"Frock"},{v:"armor",t:"Armor"}].map(x=><option value={x.v} key={x.v}>{x.t}</option>)}</select>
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