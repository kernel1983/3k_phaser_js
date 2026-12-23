#!/usr/bin/env python3
"""Calculate and cache all forced-winning opening moves for a level battle.

Usage:
    python ta.py BIG SMALL

``SMALL`` is the battle number within the big level (story entries in the
JSON file are skipped).  Results are cached as ``levels/levelBIG_SMALL.txt``.
"""

import argparse
import json
import re
import sys
from pathlib import Path

import tt


ROOT = Path(__file__).resolve().parent
LEVELS_DIR = ROOT / "levels"
CARD_STATS_FILE = LEVELS_DIR / "card_stats.json"
MAIN_LUA_FILE = ROOT / "main.lua"
CORE_NAMES = {"刘备", "关羽", "张飞", "赵云", "诸葛亮"}


def load_card_data():
    """Load the shared card-stat table used by every Lua level."""
    try:
        return json.loads(CARD_STATS_FILE.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ValueError(f"card stat file not found: {CARD_STATS_FILE}") from None


def load_general_levels():
    """Read GENERAL_LEVEL from the game source so unknown cards match the game."""
    source = MAIN_LUA_FILE.read_text(encoding="utf-8")
    match = re.search(r"local GENERAL_LEVEL = \{(.*?)\n\}", source, re.DOTALL)
    if not match:
        raise ValueError(f"cannot read GENERAL_LEVEL from {MAIN_LUA_FILE}")
    return {name: int(level) for name, level in
            re.findall(r"\['([^']+)'\]\s*=\s*(\d+)", match.group(1))}


def fallback_values(name, level):
    """Port of main.lua's fallbackCard; Lua hashes UTF-8 bytes, not characters."""
    h = 7
    for byte in name.encode("utf-8"):
        h = (h * 131 + byte) % 1000003
    base = 2 + (h % 4) + level // 2

    def side(seed):
        return max(1, min(10, base + ((h // seed) % 3) - 1))

    # tt.Card order is top, bottom, left, right.
    return side(1), side(29), side(7), side(13)


def card_values(name, level, data):
    level = max(1, min(10, level))
    versions = data.get(name)
    card = versions.get(str(level)) if versions else None
    if card is None:
        return fallback_values(name, level)
    return card["top"], card["bottom"], card["left"], card["right"]


def is_battle(stage):
    return stage.get("type") == "battle" or (stage.get("type") is None and "enemies" in stage)


def get_battle(big, small):
    path = LEVELS_DIR / f"level{big}.json"
    if not path.is_file():
        raise ValueError(f"level file not found: {path}")
    pack = json.loads(path.read_text(encoding="utf-8"))
    battles = [stage for stage in pack.get("stages", []) if is_battle(stage)]
    if not 1 <= small <= len(battles):
        raise ValueError(f"level {big} has {len(battles)} battle(s); small must be 1..{len(battles)}")
    return battles[small - 1]


def level_for(name, big, small, general_levels, player):
    # This is the deterministic new-save profile from main.lua.  Existing save
    # upgrades are intentionally not read: this tool has only BIG and SMALL.
    if player and name in CORE_NAMES:
        return 3
    level = general_levels.get(name)
    if level is not None:
        return level if player else min(10, level + (big - 1) // 4)
    return min(10, 1 + big + (small - 1) // 2)


def card_spec(entry):
    """Accept a legacy name or {\"name\": NAME, \"level\": LEVEL}."""
    if isinstance(entry, str):
        return entry, None
    if not isinstance(entry, dict) or not isinstance(entry.get("name"), str):
        raise ValueError("player/enemies entries must be a name or an object with a name")
    level = entry.get("level")
    if level is not None and (not isinstance(level, int) or isinstance(level, bool) or level < 1):
        raise ValueError(f"invalid level for {entry['name']}: {level!r}")
    return entry["name"], level


def make_state(big, small):
    battle = get_battle(big, small)
    data = load_card_data()
    general_levels = load_general_levels()
    player_names = battle.get("player") or ["刘备", "关羽", "张飞", "朱灵", "路招"]
    enemy_names = battle.get("enemies")
    if not isinstance(enemy_names, list) or len(player_names) != 5 or len(enemy_names) != 5:
        raise ValueError("a battle must define exactly five player and five enemy cards")

    player_cards = []
    for entry in player_names:
        name, specified_level = card_spec(entry)
        level = specified_level or level_for(name, big, small, general_levels, True)
        player_cards.append(tt.Card(name, card_values(name, level, data)))
    overrides = battle.get("enemyStats", {})
    enemy_cards = []
    for entry in enemy_names:
        name, specified_level = card_spec(entry)
        level = specified_level or level_for(name, big, small, general_levels, False)
        values = card_values(name, level, data)
        override = overrides.get(name)
        if override:
            values = (override.get("top", values[0]), override.get("bottom", values[1]),
                      override.get("left", values[2]), override.get("right", values[3]))
        enemy_cards.append(tt.Card(name, values))
    state = tt.State(player_cards, enemy_cards, turn=0)
    state.big, state.small = big, small
    return state


def print_hands(state):
    """Show the exact cards used for this calculation in solver-side order."""
    def show(label, cards):
        print(label)
        for number, card in enumerate(cards, start=1):
            top, bottom, left, right = card.v
            print(f"  {number}. {card.name}: 上={top} 下={bottom} 左={left} 右={right}")

    show("我方武将：", state.hands[0])
    show("敌方武将：", state.hands[1])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("big", type=int, help="big level number")
    parser.add_argument("small", type=int, help="battle number within the big level")
    parser.add_argument("--refresh", action="store_true", help="recalculate even when a cache file exists")
    args = parser.parse_args()
    if args.big < 1 or args.small < 1:
        parser.error("BIG and SMALL must be positive integers")

    cache = LEVELS_DIR / f"level{args.big}_{args.small}.txt"
    state = make_state(args.big, args.small)
    print_hands(state)
    if cache.is_file() and not args.refresh:
        print(cache.read_text(encoding="utf-8").strip())
        return

    result = tt.win_analysis_line(state)
    cache.write_text(result + "\n", encoding="utf-8")
    print(result)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, json.JSONDecodeError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(2)
