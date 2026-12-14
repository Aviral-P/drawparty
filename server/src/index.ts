import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { randomInt, randomUUID } from "node:crypto";
import { Server, Socket } from "socket.io";

const PORT = Number(process.env.PORT || 3001);
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map(s => s.trim());
const MAX_PLAYERS = 10;
const MIN_PLAYERS = 2;
const DEFAULT_WORDS = ["cat","rocket","pizza","guitar","rainbow","penguin","castle","bicycle","volcano","astronaut","toothbrush","watermelon"];
const app = express();
app.use(cors({ origin: CLIENT_ORIGINS }));
app.get("/health", (_req, res) => res.json({ ok: true, service: "drawparty-server" }));
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: CLIENT_ORIGINS },
  maxHttpBufferSize: 1e6,
  pingTimeout: 20000,
  pingInterval: 25000
});

type Avatar = { face: string; hair: string; top: string; accessory: string; skinColor: string; hairColor: string; topColor: string };
type Player = { id: string; name: string; score: number; host: boolean; guessed: boolean; avatar: Avatar };
type Point = { x: number; y: number };
type Stroke = { id: string; from: Point; to: Point; color: string; width: number; kind?: "line" | "fill" };
type Message = { name: string; text: string; system?: boolean; correct?: boolean };
type Room = {
  code: string; hostId: string; players: Player[]; words: string[]; queue: string[];
  phase: "lobby" | "playing" | "roundEnd" | "gameEnd"; round: number; totalRounds: number;
  turn: number; drawerId?: string; currentWord?: string; duration: number; roundSeconds: number;
  timer?: NodeJS.Timeout; transition?: NodeJS.Timeout; hintTimer?: NodeJS.Timeout;
  strokes: Stroke[]; messages: Message[]; createdAt: number;
};
const rooms = new Map<string, Room>();
const playerRoom = new Map<string, string>();

function makeCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 5; i++) result += alphabet[randomInt(alphabet.length)];
  return result;
}
function shuffle<T>(items: T[]): T[] {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
function drawWord(room: Room): string {
  if (room.queue.length === 0) room.queue = shuffle(room.words);
  return room.queue.pop()!;
}
function safePlayers(room: Room) {
  return room.players.map(({ id, name, score, host, guessed, avatar }) => ({ id, name, score, host, guessed, avatar }));
}
function roomState(room: Room) {
  return {
    code: room.code, hostId: room.hostId, players: safePlayers(room),
    wordCount: room.words.length, strokes: room.strokes,
    game: {
      phase: room.phase, drawerId: room.drawerId,
      drawerName: room.players.find(p => p.id === room.drawerId)?.name,
      maskedWord: room.phase === "playing" ? maskWord(room.currentWord || "") : "",
      duration: room.duration, round: room.round, totalRounds: room.totalRounds,
      guessedCount: room.players.filter(p => p.guessed).length
    }
  };
}
function maskWord(word: string) {
  return word.split(" ").map(part => [...part].map(ch => /[a-z0-9]/i.test(ch) ? "_" : ch).join(" ")).join("   ");
}
function emitRoom(room: Room) {
  io.to(room.code).emit("room:update", { players: safePlayers(room), hostId: room.hostId });
}
function message(room: Room, item: Message) {
  room.messages.push(item);
  if (room.messages.length > 150) room.messages.shift();
  io.to(room.code).emit("chat:message", item);
}
function clearTimers(room: Room) {
  if (room.timer) clearInterval(room.timer);
  if (room.transition) clearTimeout(room.transition);
  if (room.hintTimer) clearTimeout(room.hintTimer);
  room.timer = room.transition = room.hintTimer = undefined;
}
function sendGameState(room: Room) {
  io.to(room.code).emit("game:state", {
    phase: room.phase, drawerId: room.drawerId,
    drawerName: room.players.find(p => p.id === room.drawerId)?.name,
    maskedWord: room.phase === "playing" ? maskWord(room.currentWord || "") : "",
    duration: room.duration, round: room.round, totalRounds: room.totalRounds,
    guessedCount: room.players.filter(p => p.guessed).length
  });
}
function endGame(room: Room) {
  clearTimers(room);
  room.phase = "gameEnd";
  room.drawerId = undefined;
  room.currentWord = undefined;
  sendGameState(room);
  io.to(room.code).emit("game:ended", { round: room.round, totalRounds: room.totalRounds });
  message(room, { name: "DrawParty", text: "Game over! Check the final leaderboard.", system: true });
  emitRoom(room);
}
function endTurn(room: Room) {
  if (room.phase !== "playing") return;
  clearTimers(room);
  const answer = room.currentWord;
  if (!room.players.some(p => p.id !== room.drawerId && p.guessed)) io.to(room.code).emit("game:no-guesses");
  room.phase = "roundEnd";
  sendGameState(room);
  if (answer) message(room, { name: "DrawParty", text: `The word was "${answer}".`, system: true });
  room.transition = setTimeout(() => {
    if (!rooms.has(room.code) || room.phase !== "roundEnd") return;
    room.turn++;
    if (room.turn >= room.players.length) {
      room.turn = 0;
      room.round++;
    }
    if (room.round > room.totalRounds || room.players.length < MIN_PLAYERS) {
      endGame(room);
    } else {
      startTurn(room);
    }
  }, 2200);
}
function startTurn(room: Room) {
  clearTimers(room);
  if (room.players.length < MIN_PLAYERS) return endGame(room);
  room.phase = "playing";
  room.turn = room.turn % room.players.length;
  const artist = room.players[room.turn];
  room.drawerId = artist.id;
  room.currentWord = drawWord(room);
  room.duration = room.roundSeconds;
  room.strokes = [];
  room.players.forEach(p => p.guessed = false);
  io.to(room.code).emit("draw:clear");
  sendGameState(room);
  io.to(room.code).except(artist.id).emit("turn:intro", { drawerName: artist.name });
  io.to(artist.id).emit("turn:intro", { drawerName: artist.name, word: room.currentWord });
  io.to(artist.id).emit("game:word", room.currentWord);
  message(room, { name: "DrawParty", text: `${artist.name} is drawing.`, system: true });
  room.transition = setTimeout(() => {
    if (room.phase !== "playing" || room.drawerId !== artist.id) return;
    io.to(room.code).emit("turn:ready");
    room.transition = undefined;
    room.timer = setInterval(() => {
      room.duration = Math.max(0, room.duration - 1);
      io.to(room.code).emit("game:tick", room.duration);
      if (room.duration <= 0) endTurn(room);
    }, 1000);
  }, 3000);
  const revealedHintIndexes: number[] = [];
  const revealNextHint = () => {
    if (room.phase !== "playing" || !room.currentWord) return;
    const chars = [...room.currentWord];
    const candidates = chars
      .map((c, i) => /[a-z0-9]/i.test(c) && !revealedHintIndexes.includes(i) ? i : -1)
      .filter(i => i >= 0);
    if (!candidates.length) return;

    revealedHintIndexes.push(candidates[randomInt(candidates.length)]);
    const hint = chars
      .map((c, i) => revealedHintIndexes.includes(i) ? c : /[a-z0-9]/i.test(c) ? "_" : c)
      .join("")
      .split(" ")
      .map(part => [...part].join(" "))
      .join("   ");
    io.to(room.code).emit("game:hint", hint);

    if (revealedHintIndexes.length < 3 && revealedHintIndexes.length < chars.filter(c => /[a-z0-9]/i.test(c)).length) {
      room.hintTimer = setTimeout(revealNextHint, Math.max(1000, Math.floor(room.roundSeconds * 1000 * 0.2)));
    }
  };
  room.hintTimer = setTimeout(revealNextHint, Math.min(25000, Math.floor(room.roundSeconds * 1000 * 0.25)));
}
function removePlayer(socket: Socket) {
  const code = playerRoom.get(socket.id);
  if (!code) return;
  playerRoom.delete(socket.id);
  const room = rooms.get(code);
  socket.leave(code);
  if (!room) return;
  const wasDrawer = room.drawerId === socket.id;
  room.players = room.players.filter(p => p.id !== socket.id);
  if (!room.players.length) {
    clearTimers(room);
    rooms.delete(code);
    return;
  }
  if (room.hostId === socket.id) {
    room.hostId = room.players[0].id;
    room.players[0].host = true;
    message(room, { name: "DrawParty", text: `${room.players[0].name} is now the host.`, system: true });
  }
  if (room.phase === "playing" && wasDrawer) endTurn(room);
  if (room.phase === "playing" && room.players.length < MIN_PLAYERS) endGame(room);
  emitRoom(room);
}
function cleanAvatar(input: any): Avatar {
  const faces=["round","oval","square","wink","glasses","freckles","smile","serious","sleepy","shocked"];
  const hairs=["crop","long","curls","spikes","bob","ponytail","afro","mohawk","bald"];
  const tops=["hoodie","tee","overalls","suit","dress","wizard","astronaut","dino"];
  const accessories=["none","cap","crown","headphones","flower","eyepatch","mustache"];
  const hex=(v:unknown,f:string)=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v)?v:f;
  return {
    face:faces.includes(input?.face)?input.face:"smile",
    hair:hairs.includes(input?.hair)?input.hair:"curls",
    top:tops.includes(input?.top)?input.top:"hoodie",
    accessory:accessories.includes(input?.accessory)?input.accessory:"none",
    skinColor:hex(input?.skinColor,"#f2bd91"),
    hairColor:hex(input?.hairColor,"#513323"),
    topColor:hex(input?.topColor,"#ff684f")
  };
}
function validName(input: unknown) {
  return typeof input === "string" ? input.trim().replace(/\s+/g, " ").slice(0, 18) : "";
}
function cleanWords(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const cleaned = input.map(v => String(v).trim().replace(/\s+/g, " "))
    .filter(v => v.length >= 2 && v.length <= 40 && !/[<>]/.test(v));
  const unique = new Map<string,string>();
  for (const word of cleaned) if (!unique.has(word.toLocaleLowerCase())) unique.set(word.toLocaleLowerCase(), word);
  return [...unique.values()].slice(0, 5000);
}

io.on("connection", (socket: Socket) => {
  socket.on("room:create", ({ name, avatar }, ack) => {
    const playerName = validName(name);
    if (!playerName) return ack?.({ error: "Enter a nickname first." });
    let code = makeCode();
    while (rooms.has(code)) code = makeCode();
    const player: Player = { id: socket.id, name: playerName, score: 0, host: true, guessed: false, avatar: cleanAvatar(avatar) };
    const room: Room = {
      code, hostId: socket.id, players: [player], words: [...DEFAULT_WORDS], queue: [],
      phase: "lobby", round: 1, totalRounds: 2, turn: 0, duration: 80, roundSeconds: 80,
      strokes: [], messages: [], createdAt: Date.now()
    };
    rooms.set(code, room);
    playerRoom.set(socket.id, code);
    socket.join(code);
    ack?.({ code, players: safePlayers(room) });
    socket.emit("room:joined", { code, players: safePlayers(room), hostId: room.hostId, strokes: [], messages: [] });
    socket.emit("room:state", roomState(room));
  });

  socket.on("room:join", ({ name, code: rawCode, avatar }, ack) => {
    const code = String(rawCode || "").trim().toUpperCase();
    const room = rooms.get(code);
    const playerName = validName(name);
    if (!playerName) return ack?.({ error: "Enter a nickname first." });
    if (!room) return ack?.({ error: "Room not found. Check the invite code." });
    if (room.phase !== "lobby") return ack?.({ error: "This game has already started." });
    if (room.players.length >= MAX_PLAYERS) return ack?.({ error: "This room is full (10 players maximum)." });
    if (room.players.some(p => p.name.toLowerCase() === playerName.toLowerCase())) return ack?.({ error: "That nickname is already taken." });
    const player: Player = { id: socket.id, name: playerName, score: 0, host: false, guessed: false, avatar: cleanAvatar(avatar) };
    room.players.push(player);
    playerRoom.set(socket.id, code);
    socket.join(code);
    ack?.({ code, players: safePlayers(room) });
    socket.emit("room:joined", { code, players: safePlayers(room), hostId: room.hostId, strokes: room.strokes, messages: room.messages });
    socket.emit("room:state", roomState(room));
    message(room, { name: "DrawParty", text: `${playerName} joined the room.`, system: true });
    emitRoom(room);
  });

  socket.on("words:set", ({ words }, ack) => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || room.hostId !== socket.id) return ack?.({ error: "Only the host can upload words." });
    if (room.phase === "playing" || room.phase === "roundEnd") return ack?.({ error: "Wait until the game ends to change words." });
    const clean = cleanWords(words);
    if (clean.length < 10) return ack?.({ error: "Please upload at least 10 unique words." });
    room.words = clean;
    room.queue = [];
    ack?.({ count: clean.length });
    message(room, { name: "DrawParty", text: `Host loaded ${clean.length} unique words.`, system: true });
    io.to(room.code).emit("room:state", roomState(room));
  });

  socket.on("game:start", ({ rounds, roundSeconds }, ack) => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || room.hostId !== socket.id) return ack?.({ error: "Only the host can start the game." });
    if (room.players.length < MIN_PLAYERS) return ack?.({ error: `At least ${MIN_PLAYERS} players are required.` });
    if (room.players.length > MAX_PLAYERS) return ack?.({ error: "Maximum 10 players." });
    if (room.words.length < 10) return ack?.({ error: "Upload at least 10 unique words first." });
    clearTimers(room);
    room.totalRounds = Math.max(1, Math.min(5, Number(rounds) || 2));
    room.roundSeconds = Math.max(45, Math.min(120, Number(roundSeconds) || 80));
    room.duration = room.roundSeconds;
    room.round = 1;
    room.turn = 0;
    room.queue = shuffle(room.words);
    room.players.forEach(p => { p.score = 0; p.guessed = false; });
    ack?.({ ok: true });
    message(room, { name: "DrawParty", text: "Game started! Good luck.", system: true });
    startTurn(room);
    emitRoom(room);
  });

  socket.on("draw:stroke", (raw: Stroke) => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || room.phase !== "playing" || room.drawerId !== socket.id) return;
    if (!raw || !raw.from || !raw.to) return;
    const nums = [raw.from.x, raw.from.y, raw.to.x, raw.to.y, raw.width];
    if (!nums.every(Number.isFinite)) return;
    const stroke: Stroke = {
      id: typeof raw.id === "string" ? raw.id.slice(0, 100) : randomUUID(),
      from: { x: Math.max(0, Math.min(1000, raw.from.x)), y: Math.max(0, Math.min(620, raw.from.y)) },
      to: { x: Math.max(0, Math.min(1000, raw.to.x)), y: Math.max(0, Math.min(620, raw.to.y)) },
      color: typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : "#242833",
      width: Math.max(1, Math.min(72, raw.width)),
      kind: raw.kind === "fill" ? "fill" : "line"
    };
    room.strokes.push(stroke);
    if (room.strokes.length > 2500) room.strokes.shift();
    socket.to(room.code).emit("draw:stroke", stroke);
  });

  socket.on("draw:undo", (ack?: (result: any) => void) => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || room.phase !== "playing" || room.drawerId !== socket.id) {
      ack?.({ error: "Only the current artist can undo drawings." });
      return;
    }
    const lastId = room.strokes[room.strokes.length - 1]?.id;
    if (!lastId) {
      ack?.({ strokes: room.strokes });
      return;
    }
    // A single pointer gesture is made of many line segments sharing one id.
    // Remove the complete gesture, not just its final segment.
    let firstIndex = room.strokes.length - 1;
    while (firstIndex > 0 && room.strokes[firstIndex - 1].id === lastId) firstIndex--;
    room.strokes.splice(firstIndex);
    io.to(room.code).emit("draw:undo", room.strokes);
    ack?.({ strokes: room.strokes });
  });

  socket.on("draw:clear", () => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || room.phase !== "playing" || room.drawerId !== socket.id) return;
    room.strokes = [];
    io.to(room.code).emit("draw:clear");
  });

  socket.on("chat:send", ({ text }) => {
    const room = rooms.get(playerRoom.get(socket.id) || "");
    if (!room || typeof text !== "string") return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    const guess = text.trim().slice(0, 100);
    if (!guess) return;
    if (room.phase === "playing" && socket.id === room.drawerId) {
      socket.emit("chat:private", { name: player.name, text: guess });
      return;
    }
    if (room.phase === "playing" && socket.id !== room.drawerId && !player.guessed &&
        guess.localeCompare(room.currentWord || "", undefined, { sensitivity: "accent" }) === 0) {
      player.guessed = true;
      const award = Math.max(10, Math.round(50 * room.duration / room.roundSeconds));
      player.score += award;
      const artist = room.players.find(p => p.id === room.drawerId);
      if (artist) artist.score += 10;
      io.to(room.code).emit("guess:result", { correct: true, message: "Correct guess! Nice one." });
      message(room, { name: "DrawParty", text: `${player.name} guessed correctly (+${award}).`, system: true, correct: true });
      emitRoom(room);
      sendGameState(room);
      const eligible = room.players.filter(p => p.id !== room.drawerId);
      if (eligible.every(p => p.guessed)) endTurn(room);
    } else {
      io.to(room.code).emit("guess:result", { correct: false, message: "" });
      message(room, { name: player.name, text: guess });
    }
  });

  socket.on("room:leave", () => removePlayer(socket));
  socket.on("disconnect", () => removePlayer(socket));
});

httpServer.listen(PORT, () => console.log(`DrawParty server listening on http://localhost:${PORT}`));