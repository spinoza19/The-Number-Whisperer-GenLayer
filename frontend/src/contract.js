import { getReadClient, getWriteClient, getConnectedAddress } from "./chain.js";

const ADDR = "0xc76D22feF9DA4C12f4bC4b2871eD95f5cc6Bd838";
const FIRST_POLL_MS = 800;
const POLL_MS = 1200;
const TIMEOUT_MS = 180_000;

export function getWeekId() {
  return Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
}

// ── Reads ─────────────────────────────────────────────────────────────────────

export async function getRoom(roomId) {
  const raw = await getReadClient().readContract({
    address: ADDR,
    functionName: "get_room",
    args: [roomId],
  });
  return JSON.parse(raw);
}

export async function getCurrentQuestion(roomId) {
  const raw = await getReadClient().readContract({
    address: ADDR,
    functionName: "get_current_question",
    args: [roomId],
  });
  return JSON.parse(raw);
}

export async function getLeaderboard(roomId) {
  const raw = await getReadClient().readContract({
    address: ADDR,
    functionName: "get_leaderboard",
    args: [roomId],
  });
  return JSON.parse(raw);
}

export async function getPlayerXp(address) {
  return await getReadClient().readContract({
    address: ADDR,
    functionName: "get_player_xp",
    args: [address],
  });
}

export async function canPlayThisWeek(address, category, weekId) {
  return await getReadClient().readContract({
    address: ADDR,
    functionName: "can_play_this_week",
    args: [address, category, weekId],
  });
}

// ── Core: submit TX then poll contract state ──────────────────────────────────

async function submitTx(functionName, args, onStatus) {
  const client = getWriteClient();
  onStatus?.("Confirm in your wallet…");
  const hash = await client.writeContract({ address: ADDR, functionName, args });
  onStatus?.("Transaction sent! Confirming on-chain…");
  return hash;
}

async function pollUntil(checkFn, onStatus, label) {
  const start = Date.now();
  const deadline = start + TIMEOUT_MS;
  let first = true;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, first ? FIRST_POLL_MS : POLL_MS));
    first = false;
    const elapsed = Math.round((Date.now() - start) / 1000);
    onStatus?.(`${label} (${elapsed}s…)`);
    try {
      const result = await checkFn();
      if (result !== null && result !== undefined && result !== false) return result;
    } catch { /* RPC hiccup — keep polling */ }
  }
  throw new Error("Timeout waiting for confirmation. The transaction may still be processing — try refreshing in a moment.");
}

// ── Writes ────────────────────────────────────────────────────────────────────

export async function createRoom(roomId, weekId, onStatus) {
  await submitTx("create_room", [roomId, weekId], onStatus);
  return pollUntil(
    async () => { const r = await getRoom(roomId); return r?.status ? r : null; },
    onStatus,
    "Waiting for room to appear"
  );
}

const eq = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();
const findPlayer = (players, me) => players && Object.keys(players).find(a => eq(a, me));

export async function joinRoom(roomId, onStatus) {
  const me = getConnectedAddress();
  await submitTx("join_room", [roomId], onStatus);
  return pollUntil(
    async () => { const r = await getRoom(roomId); return findPlayer(r?.players, me) ? r : null; },
    onStatus,
    "Joining room"
  );
}

export async function startGame(roomId, onStatus) {
  await submitTx("start_game", [roomId], onStatus);
  return pollUntil(
    async () => { const r = await getRoom(roomId); return r?.status === "playing" ? r : null; },
    onStatus,
    "Starting game"
  );
}

export async function submitGuess(roomId, guess, onStatus) {
  const me = getConnectedAddress();
  const before = await getRoom(roomId);
  const roundKey = String(before.current_round ?? 0);
  await submitTx("submit_guess", [roomId, guess], onStatus);
  return pollUntil(
    async () => {
      const r = await getRoom(roomId);
      const guesses = r?.guesses?.[roundKey];
      if (!guesses) return null;
      const found = Object.keys(guesses).find(a => eq(a, me));
      return found ? r : null;
    },
    onStatus,
    "Submitting guess"
  );
}

export async function revealRound(roomId, onStatus) {
  const before = await getRoom(roomId);
  const beforeRound = before.current_round;
  await submitTx("reveal_round", [roomId], onStatus);
  return pollUntil(
    async () => {
      const r = await getRoom(roomId);
      return (r.current_round > beforeRound || r.status === "finished") ? r : null;
    },
    onStatus,
    "Revealing answer"
  );
}
