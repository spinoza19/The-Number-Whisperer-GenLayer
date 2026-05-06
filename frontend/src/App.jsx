import { useEffect, useState } from "react";
import { connectMetaMask, disconnect } from "./chain.js";
import {
  joinRoom,
  startGame,
  getRoom,
  getPlayerXp,
  getWeekId,
} from "./contract.js";
import { sameAddr } from "./lib/format.js";

import Toast from "./components/Toast.jsx";
import Home from "./screens/Home.jsx";
import HostScreen from "./screens/Host.jsx";
import Lobby from "./screens/Lobby.jsx";
import Game from "./screens/Game.jsx";
import Reveal from "./screens/Reveal.jsx";
import Final from "./screens/Final.jsx";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [address, setAddress] = useState(null);
  const [xp, setXp] = useState(0);
  const [roomId, setRoomId] = useState(null);
  const [room, setRoom] = useState(null);
  const [lastRound, setLastRound] = useState(0);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const isHost = sameAddr(room?.host, address);
  const weekId = getWeekId();

  // Poll room while in lobby or game
  useEffect(() => {
    if (!roomId || !["lobby", "game"].includes(screen)) return;
    const poll = setInterval(async () => {
      try {
        const r = await getRoom(roomId);
        setRoom(r);
        if (r.status === "playing" && screen === "lobby") setScreen("game");
      } catch {
        /* swallow polling errors */
      }
    }, 2000);
    return () => clearInterval(poll);
  }, [roomId, screen]);

  // Auto-clear status/error after a few seconds
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 6000);
    return () => clearTimeout(t);
  }, [error]);

  const handleConnect = async () => {
    setLoading(true);
    setError("");
    try {
      const addr = await connectMetaMask();
      setAddress(addr);
      const xpVal = await getPlayerXp(addr);
      setXp(Number(xpVal));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setAddress(null);
    setXp(0);
  };

  const handleCreated = async (id) => {
    setRoomId(id);
    try {
      const r = await getRoom(id);
      setRoom(r);
    } catch {
      /* ignore — lobby polling will pick it up */
    }
    setScreen("lobby");
  };

  const handleJoin = async (id) => {
    setLoading(true);
    setError("");
    try {
      const r = await getRoom(id);
      if (!r?.status) throw new Error("Room not found");
      setRoomId(id);
      setRoom(r);
      if (r.status === "waiting") {
        setStatus("Joining room…");
        const r2 = await joinRoom(id, setStatus);
        setStatus("");
        setRoom(r2);
        setScreen("lobby");
      } else if (r.status === "playing") {
        setScreen("game");
      } else {
        setScreen("final");
      }
    } catch (e) {
      setError(e.message);
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    setError("");
    try {
      setStatus("Starting game…");
      const r = await startGame(roomId, setStatus);
      setStatus("");
      setRoom(r);
      setScreen("game");
    } catch (e) {
      setError(e.message);
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  const handleRoundDone = (r) => {
    setRoom(r);
    setLastRound(r.current_round - 1);
    setScreen("reveal");
  };

  const handleNext = () => {
    if (room?.status === "finished") setScreen("final");
    else setScreen("game");
  };

  const handleRefresh = async () => {
    try {
      const r = await getRoom(roomId);
      setRoom(r);
    } catch {
      /* noop */
    }
  };

  const goHome = async () => {
    setScreen("home");
    setRoom(null);
    setRoomId(null);
    if (address) {
      try {
        const v = await getPlayerXp(address);
        setXp(Number(v));
      } catch {
        /* noop */
      }
    }
  };

  // Refresh XP whenever we land on home
  useEffect(() => {
    if (screen === "home" && address) {
      getPlayerXp(address)
        .then((v) => setXp(Number(v)))
        .catch(() => {});
    }
  }, [screen, address]);

  const commonBarProps = {
    address,
    xp,
    loading,
    onConnect: handleConnect,
    onDisconnect: handleDisconnect,
    onHome: goHome,
  };

  return (
    <>
      {screen === "home" && (
        <Home
          {...commonBarProps}
          weekId={weekId}
          onHost={() => setScreen("host")}
          onJoin={handleJoin}
        />
      )}

      {screen === "host" && (
        <HostScreen
          {...commonBarProps}
          onBack={() => setScreen("home")}
          onCreated={handleCreated}
          setStatus={setStatus}
          setError={setError}
        />
      )}

      {screen === "lobby" && room && (
        <Lobby
          {...commonBarProps}
          roomId={roomId}
          room={room}
          isHost={isHost}
          onStart={handleStart}
          onRefresh={handleRefresh}
          onBack={goHome}
        />
      )}

      {screen === "game" && room && (
        <Game
          {...commonBarProps}
          roomId={roomId}
          room={room}
          isHost={isHost}
          onRoundDone={handleRoundDone}
          setStatus={setStatus}
          setError={setError}
        />
      )}

      {screen === "reveal" && room && (
        <Reveal
          {...commonBarProps}
          roomId={roomId}
          room={room}
          roundIdx={lastRound}
          onNext={handleNext}
        />
      )}

      {screen === "final" && (
        <Final
          {...commonBarProps}
          roomId={roomId}
          onHome={goHome}
        />
      )}

      <Toast msg={status} err={error} />
    </>
  );
}
