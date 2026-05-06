# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *
import json

# ── Pre-baked question banks (no LLM at create_room — zero timeout risk) ─────
# week_id % 4 picks the category, week_id % len(bank) picks which 5 questions
QUESTION_BANKS = {
    "Crypto & Markets": [
        {"text": "Approximately how many USD is 1 Bitcoin (BTC) worth?", "answer": 65000, "unit": "USD", "difficulty": "easy"},
        {"text": "Approximately how many USD is 1 Ethereum (ETH) worth?", "answer": 3500, "unit": "USD", "difficulty": "easy"},
        {"text": "What is the approximate total crypto market cap in USD trillions?", "answer": 2.5, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "Approximately how many USD is 1 Solana (SOL) worth?", "answer": 150, "unit": "USD", "difficulty": "medium"},
        {"text": "What is Bitcoin's all-time high price in USD (reached in 2025)?", "answer": 109000, "unit": "USD", "difficulty": "hard"},
        {"text": "Approximately how many USD is 1 BNB (Binance Coin) worth?", "answer": 580, "unit": "USD", "difficulty": "medium"},
        {"text": "Approximately how many USD is 1 Dogecoin (DOGE) worth?", "answer": 0.15, "unit": "USD", "difficulty": "hard"},
        {"text": "What is the approximate market cap of Bitcoin in USD trillions?", "answer": 1.3, "unit": "USD trillion", "difficulty": "hard"},
        {"text": "How many Bitcoins will ever exist (max supply)?", "answer": 21000000, "unit": "BTC", "difficulty": "medium"},
        {"text": "Approximately how many USD is 1 Cardano (ADA) worth?", "answer": 0.45, "unit": "USD", "difficulty": "hard"},
    ],
    "World Populations": [
        {"text": "What is the approximate population of China in millions?", "answer": 1400, "unit": "million people", "difficulty": "easy"},
        {"text": "What is the approximate population of the United States in millions?", "answer": 335, "unit": "million people", "difficulty": "easy"},
        {"text": "What is the approximate population of Brazil in millions?", "answer": 215, "unit": "million people", "difficulty": "medium"},
        {"text": "What is the approximate population of Japan in millions?", "answer": 125, "unit": "million people", "difficulty": "easy"},
        {"text": "What is the approximate population of Nigeria in millions?", "answer": 220, "unit": "million people", "difficulty": "medium"},
        {"text": "What is the approximate population of Germany in millions?", "answer": 84, "unit": "million people", "difficulty": "medium"},
        {"text": "What is the approximate population of Morocco in millions?", "answer": 37, "unit": "million people", "difficulty": "hard"},
        {"text": "What is the approximate total world population in billions?", "answer": 8, "unit": "billion people", "difficulty": "easy"},
        {"text": "What is the approximate population of Indonesia in millions?", "answer": 280, "unit": "million people", "difficulty": "medium"},
        {"text": "What is the approximate population of Mexico in millions?", "answer": 130, "unit": "million people", "difficulty": "medium"},
    ],
    "Science & Space": [
        {"text": "How far is the Moon from Earth in km?", "answer": 384400, "unit": "km", "difficulty": "medium"},
        {"text": "How far is the Sun from Earth in million km?", "answer": 150, "unit": "million km", "difficulty": "easy"},
        {"text": "What is the speed of light in km/s?", "answer": 299792, "unit": "km/s", "difficulty": "hard"},
        {"text": "What is the diameter of Earth in km?", "answer": 12742, "unit": "km", "difficulty": "medium"},
        {"text": "What is the temperature of the Sun's surface in degrees Celsius?", "answer": 5500, "unit": "°C", "difficulty": "medium"},
        {"text": "What is the height of Mount Everest in meters?", "answer": 8848, "unit": "meters", "difficulty": "easy"},
        {"text": "What is the depth of the Mariana Trench in meters?", "answer": 11034, "unit": "meters", "difficulty": "medium"},
        {"text": "What is the speed of sound in air in m/s?", "answer": 343, "unit": "m/s", "difficulty": "easy"},
        {"text": "How many bones are in the adult human body?", "answer": 206, "unit": "bones", "difficulty": "medium"},
        {"text": "What is the approximate diameter of the Milky Way galaxy in light-years?", "answer": 100000, "unit": "light-years", "difficulty": "hard"},
    ],
    "Economy & Finance": [
        {"text": "What is the approximate GDP of the United States in USD trillions?", "answer": 27, "unit": "USD trillion", "difficulty": "easy"},
        {"text": "What is the approximate GDP of China in USD trillions?", "answer": 18, "unit": "USD trillion", "difficulty": "easy"},
        {"text": "What is the approximate market cap of Apple Inc. in USD trillions?", "answer": 3, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "What is the approximate GDP of Japan in USD trillions?", "answer": 4.2, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "What is the approximate US national debt in USD trillions?", "answer": 34, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "What is the approximate world total GDP in USD trillions?", "answer": 105, "unit": "USD trillion", "difficulty": "hard"},
        {"text": "What is the approximate market cap of Microsoft in USD trillions?", "answer": 3, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "What is the approximate GDP of Germany in USD trillions?", "answer": 4.1, "unit": "USD trillion", "difficulty": "medium"},
        {"text": "What is the approximate market cap of Saudi Aramco in USD trillions?", "answer": 2, "unit": "USD trillion", "difficulty": "hard"},
        {"text": "What is the approximate GDP of Morocco in USD billions?", "answer": 145, "unit": "USD billion", "difficulty": "hard"},
    ],
}

CATEGORY_ORDER = ["Crypto & Markets", "World Populations", "Science & Space", "Economy & Finance"]


def _pick_questions(category: str, week_id: int, room_id: str) -> list:
    bank = QUESTION_BANKS[category]
    n = len(bank)
    # Hash room_id into a deterministic seed for variety per room
    h = 0
    for c in room_id:
        h = (h * 31 + ord(c)) % 1000003
    start = (h + week_id * 7) % n
    # Step of 3 (coprime with 10) guarantees 5 distinct questions
    indices = [(start + i * 3) % n for i in range(5)]
    return [bank[i] for i in indices]


class NumberWhisperer(gl.Contract):
    rooms: TreeMap[str, str]
    leaderboard: TreeMap[str, u32]
    weekly_played: TreeMap[str, u32]

    def __init__(self):
        pass

    def _get_room(self, room_id: str) -> dict:
        assert room_id in self.rooms, f"Room '{room_id}' not found"
        return json.loads(self.rooms[room_id])

    # ── Writes ────────────────────────────────────────────────────────────────

    @gl.public.write
    def create_room(self, room_id: str, week_id: int) -> None:
        """Deterministic room creation — host is auto-joined as a player."""
        assert room_id not in self.rooms, "Room ID already taken"

        host = str(gl.message.sender_address)
        category = CATEGORY_ORDER[week_id % len(CATEGORY_ORDER)]
        questions = _pick_questions(category, week_id, room_id)

        # Host is auto-joined (no weekly lock — they sponsor the game)
        room = {
            "host": host,
            "category": category,
            "week_id": week_id,
            "questions": questions,
            "players": {host: True},
            "scores": {host: 0},
            "guesses": {},
            "round_results": {},
            "current_round": -1,
            "status": "waiting",
        }
        self.rooms[room_id] = json.dumps(room)

    @gl.public.write
    def join_room(self, room_id: str) -> None:
        room = self._get_room(room_id)
        player = str(gl.message.sender_address)

        assert room["status"] == "waiting", "Game already started"
        assert len(room["players"]) < 8, "Room full (max 8 players)"
        assert player not in room["players"], "You are already in this room"

        lock_key = f"{player}_{room['week_id']}_{room['category']}"
        assert int(self.weekly_played.get(lock_key, 0)) == 0, \
            "You already played this category this week!"

        room["players"][player] = True
        room["scores"][player] = 0
        self.rooms[room_id] = json.dumps(room)

    @gl.public.write
    def start_game(self, room_id: str) -> None:
        room = self._get_room(room_id)
        assert str(gl.message.sender_address) == room["host"], "Only the host can start"
        assert room["status"] == "waiting", "Game already started"
        assert len(room["players"]) >= 1, "Need at least 1 player"

        room["status"] = "playing"
        room["current_round"] = 0
        self.rooms[room_id] = json.dumps(room)

    @gl.public.write
    def submit_guess(self, room_id: str, guess: str) -> None:
        room = self._get_room(room_id)
        player = str(gl.message.sender_address)

        assert room["status"] == "playing", "Game not in progress"
        assert player in room["players"], "You are not in this room"

        round_key = str(room["current_round"])
        if round_key not in room["guesses"]:
            room["guesses"][round_key] = {}

        assert player not in room["guesses"][round_key], "Already submitted a guess this round"
        room["guesses"][round_key][player] = guess
        self.rooms[room_id] = json.dumps(room)

    @gl.public.write
    def reveal_round(self, room_id: str) -> None:
        room = self._get_room(room_id)
        assert str(gl.message.sender_address) == room["host"], "Only the host can reveal"
        assert room["status"] == "playing", "Game not active"

        round_idx = room["current_round"]
        question = room["questions"][round_idx]
        correct = float(question["answer"])
        round_key = str(round_idx)
        round_guesses = room["guesses"].get(round_key, {})

        round_scores = {}
        for player, guess_str in round_guesses.items():
            try:
                # Extract only digits, dot, and minus sign — strip ANY units/text
                allowed = set("0123456789.-")
                clean = "".join(c for c in guess_str if c in allowed)
                # Guard against empty/malformed strings like "." or "-"
                if not clean or clean in (".", "-", "-."):
                    score = 0
                else:
                    guess = float(clean)
                    if correct == 0:
                        score = 1000 if abs(guess) < 0.001 else 0
                    else:
                        error_pct = abs(guess - correct) / abs(correct)
                        score = max(0, int((1.0 - min(error_pct, 1.0)) * 1000))
            except (ValueError, ZeroDivisionError):
                score = 0

            round_scores[player] = score
            room["scores"][player] = room["scores"].get(player, 0) + score

        room["round_results"][round_key] = {
            "question": question["text"],
            "correct_answer": correct,
            "unit": question["unit"],
            "difficulty": question.get("difficulty", "medium"),
            "player_scores": round_scores,
        }

        room["current_round"] += 1

        if room["current_round"] >= len(room["questions"]):
            room["status"] = "finished"
            room["xp_awarded"] = self._distribute_xp(room)

        self.rooms[room_id] = json.dumps(room)

    def _distribute_xp(self, room: dict) -> dict:
        """XP scales with proximity to correct answers, plus small rank bonus.

        - Base XP: total_score // 25  (max 5000 score → 200 XP)
        - Rank bonus: small competitive boost
        - Result: closer guesses → more XP, regardless of rank
        """
        RANK_BONUS = [30, 20, 10, 5, 5, 0, 0, 0]
        sorted_players = sorted(room["scores"].items(), key=lambda x: x[1], reverse=True)
        xp_awarded = {}

        for i, (player, total_score) in enumerate(sorted_players):
            # Proximity-based XP (the closer your guesses, the more XP)
            base_xp = int(total_score) // 25
            # Small rank bonus
            bonus = RANK_BONUS[min(i, len(RANK_BONUS) - 1)]
            xp = base_xp + bonus

            current = int(self.leaderboard.get(player, 0))
            self.leaderboard[player] = current + xp
            xp_awarded[player] = xp
            lock_key = f"{player}_{room['week_id']}_{room['category']}"
            self.weekly_played[lock_key] = u32(1)

        return xp_awarded

    # ── Views ─────────────────────────────────────────────────────────────────

    @gl.public.view
    def get_room(self, room_id: str) -> str:
        room = self._get_room(room_id)
        safe = dict(room)
        if room["status"] != "finished":
            safe["questions"] = [
                {"text": q["text"], "unit": q["unit"], "difficulty": q.get("difficulty", "medium")}
                for q in room["questions"]
            ]
        return json.dumps(safe)

    @gl.public.view
    def get_current_question(self, room_id: str) -> str:
        room = self._get_room(room_id)
        if room["status"] != "playing":
            return json.dumps({"error": "Game not in progress"})
        round_idx = room["current_round"]
        if round_idx >= len(room["questions"]):
            return json.dumps({"error": "No more questions"})
        q = room["questions"][round_idx]
        return json.dumps({
            "round": round_idx + 1,
            "total_rounds": len(room["questions"]),
            "text": q["text"],
            "unit": q["unit"],
            "difficulty": q.get("difficulty", "medium"),
            "category": room["category"],
        })

    @gl.public.view
    def get_leaderboard(self, room_id: str) -> str:
        room = self._get_room(room_id)
        sorted_players = sorted(room["scores"].items(), key=lambda x: x[1], reverse=True)
        entries = [
            {"rank": rank, "address": player, "total_score": score,
             "xp_earned": room.get("xp_awarded", {}).get(player, 0)}
            for rank, (player, score) in enumerate(sorted_players, 1)
        ]
        return json.dumps({
            "room_id": room_id,
            "category": room["category"],
            "status": room["status"],
            "leaderboard": entries,
            "round_results": room.get("round_results", {}),
        })

    @gl.public.view
    def get_player_xp(self, player_address: str) -> u32:
        return self.leaderboard.get(player_address, u32(0))

    @gl.public.view
    def can_play_this_week(self, player_address: str, category: str, week_id: int) -> bool:
        lock_key = f"{player_address}_{week_id}_{category}"
        return int(self.weekly_played.get(lock_key, 0)) == 0
