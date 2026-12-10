#!/usr/bin/env python3
"""
九州最优策略求解器
最小-最大搜索 + Alpha-Beta 剪枝

牌面格式: <名字> <上> <下> <左> <右>
数值: 1-9, A=10

用法:
  python tt.py
  交互模式：依次输入你的5张牌、对方的5张牌、谁先手
  程序输出最佳下法及预期结果

  lovec.exe . | python tt.py
  管道模式：读取 STATE|...，输出 WINMOVES|...
  dead=1 表示按最优对手计算无法强制获胜

  python tt.py --run
  由 tt.py 启动 lovec.exe 并实时读取 STATE|...

  python tt.py "STATE|..."
  直接分析一条状态行
"""

import os
import subprocess
import sys
from functools import lru_cache

T, B, L, R = 0, 1, 2, 3

# for flat board (r*3 + c)
ADJ = [(-3, T, B), (3, B, T), (-1, L, R), (1, R, L)]
POS_RANK = [4, 1, 5, 2, 0, 3, 6, 8, 7]
_POS_SCORE = [8 - r for r in POS_RANK]
PROVINCES = ['并州', '冀州', '幽州', '豫州', '兖州', '徐州', '益州', '荆州', '扬州']


class Card:
    __slots__ = ('name', 'v')

    def __init__(self, name, v):
        self.name = name
        self.v = v

    def __repr__(self):
        return f"{self.name}({self.v[T]}/{self.v[B]}/{self.v[L]}/{self.v[R]})"


def fval(v):
    if v >= 10:
        return chr(ord('A') + v - 10)
    return str(v)


def parse_card(s, idx=0):
    s = s.strip()
    # 支持无空格输入: "8646" 或 "8 6 4 6" → 统一去掉空格后处理
    flat = s.replace(' ', '')
    if len(flat) == 4:
        nums = []
        ok = True
        for c in flat:
            cu = c.upper()
            if cu == 'A':
                nums.append(10)
            elif '1' <= c <= '9':
                nums.append(int(c))
            else:
                ok = False
                break
        if ok:
            return Card(f"Card{idx}", tuple(nums))

    parts = s.split()
    if len(parts) == 4:
        # just values: top bottom left right
        nums = []
        for p in parts:
            p = p.upper()
            if 'A' <= p <= 'E':
                nums.append(ord(p) - ord('A') + 10)
            else:
                nums.append(int(p))
        if len(nums) == 4:
            return Card(f"Card{idx}", tuple(nums))
        return None
    if len(parts) >= 5:
        # name + values or values + name
        for name_pos in (0, -1):
            nidx = name_pos if name_pos >= 0 else len(parts) - 1
            name = parts[nidx]
            nums = []
            ok = True
            for i, p in enumerate(parts):
                if i == nidx:
                    continue
                p = p.upper()
                if 'A' <= p <= 'E':
                    nums.append(ord(p) - ord('A') + 10)
                elif '0' <= p <= '9':
                    nums.append(int(p))
                else:
                    ok = False
                    break
            if ok and len(nums) == 4:
                return Card(name, tuple(nums))
    return None


# ---------------------------------------------------------------------------
# State (mutable, for I/O & display)
# ---------------------------------------------------------------------------

class State:
    __slots__ = ('board', 'hands', 'turn', 'big', 'small')

    def __init__(self, hand0, hand1, turn=0):
        self.board = [None] * 9
        self.hands = [list(hand0), list(hand1)]
        self.turn = turn
        self.big = None
        self.small = None

    def copy(self):
        s = State.__new__(State)
        s.board = self.board[:]
        s.hands = [list(self.hands[0]), list(self.hands[1])]
        s.turn = self.turn
        s.big = self.big
        s.small = self.small
        return s

    def is_terminal(self):
        return all(c is not None for c in self.board)

    def winner(self):
        if not self.is_terminal():
            return None
        p0, p1 = self.count()
        return 1 if p0 > p1 else (-1 if p1 > p0 else 0)

    def count(self):
        p0 = sum(1 for c in self.board if c and c[0] == 0)
        p1 = sum(1 for c in self.board if c and c[0] == 1)
        p0 += len(self.hands[0])
        p1 += len(self.hands[1])
        return p0, p1

    def moves(self):
        m = []
        hand = self.hands[self.turn]
        for pos in range(9):
            if self.board[pos] is None:
                for i in range(len(hand)):
                    m.append((i, pos // 3, pos % 3))
        return m

    def apply(self, move):
        ci, r, c = move
        card = self.hands[self.turn][ci]
        s = self.copy()
        owner = s.turn
        pos = r * 3 + c
        s.board[pos] = (owner, card)
        del s.hands[s.turn][ci]

        flipped = set()
        stack = [pos]
        while stack:
            p = stack.pop()
            cur_owner, cur_card = s.board[p]
            for dp, ms, os in ADJ:
                np = p + dp
                if 0 <= np < 9:
                    # boundary check for left/right
                    if dp == -1 and p % 3 == 0:
                        continue
                    if dp == 1 and p % 3 == 2:
                        continue
                    cell = s.board[np]
                    if cell and cell[0] != cur_owner and np not in flipped:
                        if cur_card.v[ms] > cell[1].v[os]:
                            s.board[np] = (cur_owner, cell[1])
                            flipped.add(np)
        s.turn = 1 - s.turn
        return s

    def show(self, highlight=None):
        board_cards = sum(1 for c in self.board if c is not None)
        p0, p1 = self.count()
        print(f"  P0(你): {p0}  |  P1(对手): {p1}  |  盘面: {board_cards}/9")

        sep = "+--------+--------+--------+"
        for r in range(3):
            print(sep)
            line = "|"
            for c in range(3):
                cell = self.board[r * 3 + c]
                if cell:
                    line += f"   {fval(cell[1].v[T]):>2}   |"
                else:
                    line += "        |"
            print(line)
            line = "|"
            for c in range(3):
                cell = self.board[r * 3 + c]
                if cell:
                    owner = "P0" if cell[0] == 0 else "P1"
                    lv = fval(cell[1].v[L])
                    rv = fval(cell[1].v[R])
                    if highlight and (r, c) == highlight:
                        line += f"{lv:>2}>{owner} {rv:<2}|"
                    else:
                        line += f"{lv:>2} {owner} {rv:<2}|"
                else:
                    line += f"  {PROVINCES[r * 3 + c]}  |"
            print(line)
            line = "|"
            for c in range(3):
                cell = self.board[r * 3 + c]
                if cell:
                    line += f"   {fval(cell[1].v[B]):>2}   |"
                else:
                    line += "        |"
            print(line)
        print(sep)

        print(f"  P0(你) 手牌: {[str(c) for c in self.hands[0]]}")
        print(f"  P1(对手) 手牌: {[str(c) for c in self.hands[1]]}")
        print(f"  回合: {'P0(你)' if self.turn == 0 else 'P1(对手)'}")


# ---------------------------------------------------------------------------
# Pipe mode: parse one-line state from lovec.exe
# ---------------------------------------------------------------------------

def parse_state_line(line):
    parts = line.strip().split('|')
    if len(parts) < 5 or parts[0] != 'STATE':
        raise ValueError('not a STATE line')
    turn = int(parts[1])
    board_tokens = parts[2].split(';')
    if len(board_tokens) != 9:
        raise ValueError(f'board needs 9 cells, got {len(board_tokens)}')
    board = [None] * 9
    for i, tok in enumerate(board_tokens):
        if tok == '_':
            continue
        owner_s, vals_s = tok.split(':', 1)
        owner = int(owner_s)
        vals = tuple(int(x) for x in vals_s.split(','))
        if len(vals) != 4:
            raise ValueError('bad board card')
        board[i] = (owner, Card('', vals))

    def parse_hand(s, prefix):
        cards = []
        if s == '':
            return cards
        for tok in s.split(';'):
            if ':' in tok:
                name, vals_s = tok.split(':', 1)
            else:
                name, vals_s = f'{prefix}{len(cards) + 1}', tok
            vals = tuple(int(x) for x in vals_s.split(','))
            if len(vals) != 4:
                raise ValueError('bad hand card')
            cards.append(Card(name, vals))
        return cards

    st = State(parse_hand(parts[3], 'P0_'), parse_hand(parts[4], 'P1_'), turn)
    st.board = board
    for part in parts[5:]:
        if part.startswith('big='):
            st.big = int(part[4:])
        elif part.startswith('small='):
            st.small = int(part[6:])
    return st


def best_move_line(st):
    score, move = solve(st)
    if move is None:
        return None
    ci, r, c = move
    return f'{ci + 1},{r + 1},{c + 1}'


def state_to_solver(st):
    board = tuple(None if c is None else (c[0], c[1].v) for c in st.board)
    h0 = tuple(c.v for c in st.hands[0])
    h1 = tuple(c.v for c in st.hands[1])
    return board, h0, h1


def _quick_move_score(board, card, pos, turn):
    score = 0
    for dp, mine, theirs in ADJ:
        np = pos + dp
        if 0 <= np < 9:
            if dp == -1 and pos % 3 == 0:
                continue
            if dp == 1 and pos % 3 == 2:
                continue
            cell = board[np]
            if cell and cell[0] != turn:
                if card[mine] > cell[1][theirs]:
                    score += 100
            elif cell is None:
                score += 1
    return score + _POS_SCORE[pos] * 2 + sum(card)


_step_count = 0


def _tick():
    global _step_count
    _step_count += 1
    if _step_count % 100000 == 0:
        print(f'PROGRESS|steps={_step_count}', file=sys.stderr, flush=True)


@lru_cache(maxsize=None)
def _can_win(board, h0, h1, turn):
    _tick()
    h0 = tuple(sorted(h0))
    h1 = tuple(sorted(h1))
    if all(c is not None for c in board):
        p0 = sum(1 for c in board if c and c[0] == 0) + len(h0)
        p1 = sum(1 for c in board if c and c[0] == 1) + len(h1)
        return p0 > p1

    hand = h0 if turn == 0 else h1
    if not hand:
        return _can_win(board, h0, h1, 1 - turn)

    moves = []
    seen = set()
    for i, card in enumerate(hand):
        if card in seen:
            continue
        seen.add(card)
        for pos in range(9):
            if board[pos] is None:
                moves.append((_quick_move_score(board, card, pos, turn), i, pos))
    moves.sort(reverse=True)

    if turn == 0:
        for _, i, pos in moves:
            nb, nh0, nh1, nt = _apply(board, h0, h1, 0, i, pos)
            if _can_win(nb, nh0, nh1, nt):
                return True
        return False
    else:
        for _, i, pos in moves:
            nb, nh0, nh1, nt = _apply(board, h0, h1, 1, i, pos)
            if not _can_win(nb, nh0, nh1, nt):
                return False
        return True


def situation_text(st):
    occupied = sum(1 for c in st.board if c is not None)
    p0, p1 = st.count()
    prefix = ''
    if st.big is not None and st.small is not None:
        prefix = f'big={st.big} small={st.small} '
    return (
        f'{prefix}turn={st.turn} filled={occupied}/9 '
        f'hand={len(st.hands[0])}/{len(st.hands[1])} score={p0}/{p1}'
    )


def win_analysis_line(st):
    global _step_count
    board, h0, h1 = state_to_solver(st)
    print(f'CALCULATING... {situation_text(st)}', file=sys.stderr, flush=True)
    _step_count = 0
    total = len(st.moves())
    if not _can_win(board, h0, h1, 0):
        return f'WINMOVES|best=|wins=0|total={total}|dead=1|moves='
    winning_moves = []
    for move in st.moves():
        ns = st.apply(move)
        nb, nh0, nh1 = state_to_solver(ns)
        if _can_win(nb, nh0, nh1, 1):
            ci, r, c = move
            winning_moves.append(f'{ci + 1},{r + 1},{c + 1}')
    best = winning_moves[0] if winning_moves else ''
    return f'WINMOVES|best={best}|wins={len(winning_moves)}|total={total}|dead=0|moves={";".join(winning_moves)}'


def handle_state_line(line):
    line = line.strip()
    if not line.startswith('STATE|'):
        return
    try:
        st = parse_state_line(line)
        if st.turn != 0:
            return
        print(win_analysis_line(st), flush=True)
    except Exception as e:
        print(f'ERR|{e}', file=sys.stderr, flush=True)


def pipe_mode():
    while True:
        line = sys.stdin.readline()
        if not line:
            break
        handle_state_line(line)


def launch_love():
    base = os.path.dirname(os.path.abspath(__file__))
    lovec = os.path.join(base, '..', 'love2d', 'lovec.exe')
    if not os.path.exists(lovec):
        lovec = os.path.join(base, '..', 'love2d', 'lovec')
    game = base
    extra = [a for a in sys.argv[1:] if a != '--run']
    if extra:
        lovec = extra[0]
    if len(extra) > 1:
        game = extra[1]
    lovec = os.path.abspath(lovec)
    game = os.path.abspath(game)
    if not os.path.exists(lovec):
        print(f'LOVEC not found: {lovec}', file=sys.stderr, flush=True)
        return
    print(f'LAUNCH|{lovec}|{game}', file=sys.stderr, flush=True)
    proc = subprocess.Popen(
        [lovec, game],
        cwd=game,
        stdout=subprocess.PIPE,
        stderr=None,
        text=True,
        encoding='utf-8',
        errors='replace',
        bufsize=1,
    )
    try:
        while True:
            line = proc.stdout.readline()
            if not line:
                break
            handle_state_line(line)
    except KeyboardInterrupt:
        pass
    finally:
        if proc.poll() is None:
            proc.terminate()


# ---------------------------------------------------------------------------
# Solver  (flat tuple state + alpha-beta)
# ---------------------------------------------------------------------------

def solve(state):
    board = tuple(None if c is None else (c[0], c[1].v) for c in state.board)
    h0 = tuple(c.v for c in state.hands[0])
    h1 = tuple(c.v for c in state.hands[1])
    score, move = _search(board, h0, h1, state.turn)
    if move is not None:
        ci, pos = move
        return score, (ci, pos // 3, pos % 3)
    return score, None


def _apply(board, h0, h1, turn, ci, pos):
    card = (h0 if turn == 0 else h1)[ci]
    nb = list(board)
    nb[pos] = (turn, card)

    flipped = set()
    stack = [pos]
    while stack:
        p = stack.pop()
        cur_owner, cur_card = nb[p]
        for dp, ms, os in ADJ:
            np = p + dp
            if 0 <= np < 9:
                if dp == -1 and p % 3 == 0: continue
                if dp == 1 and p % 3 == 2: continue
                cell = nb[np]
                if cell and cell[0] != cur_owner and np not in flipped:
                    if cur_card[ms] > cell[1][os]:
                        nb[np] = (cur_owner, cell[1])
                        flipped.add(np)

    new_board = tuple(nb)
    hand = list(h0 if turn == 0 else h1)
    del hand[ci]
    hand_t = tuple(hand)
    new_h0 = hand_t if turn == 0 else h0
    new_h1 = h1 if turn == 0 else hand_t
    return new_board, new_h0, new_h1, 1 - turn


def _move_key(m, board, hand, turn):
    ci, pos = m
    card = hand[ci]
    return -(_POS_SCORE[pos] * 10 + card[0] + card[1] + card[2] + card[3])


def _search(board, h0, h1, turn, alpha=-1e9, beta=1e9):
    if all(c is not None for c in board):
        p0 = sum(1 for c in board if c and c[0] == 0) + len(h0)
        p1 = sum(1 for c in board if c and c[0] == 1) + len(h1)
        return p0 - p1, None

    hand = h0 if turn == 0 else h1
    moves = [(i, p) for i in range(len(hand))
             for p in range(9) if board[p] is None]

    if not moves:
        nb, nh0, nh1, nt = board, h0, h1, 1 - turn
        val, _ = _search(nb, nh0, nh1, nt, alpha, beta)
        return val, None

    moves.sort(key=lambda m: _move_key(m, board, hand, turn))
    best_move = moves[0]

    if turn == 0:
        best = -1e9
        for m in moves:
            nb, nh0, nh1, nt = _apply(board, h0, h1, 0, m[0], m[1])
            val, _ = _search(nb, nh0, nh1, nt, alpha, beta)
            if val > best:
                best = val
                best_move = m
            alpha = max(alpha, best)
            if beta <= alpha:
                break
        return best, best_move
    else:
        best = 1e9
        for m in moves:
            nb, nh0, nh1, nt = _apply(board, h0, h1, 1, m[0], m[1])
            val, _ = _search(nb, nh0, nh1, nt, alpha, beta)
            if val < best:
                best = val
                best_move = m
            beta = min(beta, best)
            if beta <= alpha:
                break
        return best, best_move


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def read_cards(label):
    cards = []
    print(f"输入{label}的5张牌（每行一张）:")
    print("  格式: <上> <下> <左> <右>  例: 8 6 4 6 或 8646")
    while len(cards) < 5:
        line = input(f"  第{len(cards) + 1}张: ").strip()
        if not line:
            continue
        c = parse_card(line, len(cards) + 1)
        if c:
            cards.append(c)
        else:
            print("  格式错误！请用: 上 下 左 右")
    return cards


def main():
    state_args = [a for a in sys.argv[1:] if a.startswith('STATE|')]
    if state_args:
        for line in state_args:
            handle_state_line(line)
        return
    if '--run' in sys.argv:
        launch_love()
        return
    if not sys.stdin.isatty():
        pipe_mode()
        return
    print("===== 九州最优策略求解器 =====")
    print()

    p0 = read_cards("你")
    p1 = read_cards("对手")
    fp = input("谁先手？(0=你, 1=对手, 回车=你): ").strip()
    turn = 0 if fp in ('', '0', '你') else 1

    st = State(p0, p1, turn)
    print("\n" + "=" * 50)
    print("初始局面:")
    st.show()

    while not st.is_terminal():
        print("\n" + "-" * 50)
        if st.turn == 0:
            print("计算最佳下法...")
            score, move = solve(st)

            if move is None:
                print("没有可下的位置。")
                break

            ci, r, c = move
            card = st.hands[0][ci]
            print(f"\n>> 最佳下法: 将 [{card}] 放在第 {r + 1} 行第 {c + 1} 列")

            exp_p0 = (10 + score) // 2
            exp_p1 = 10 - exp_p0
            if score > 0:
                outcome = f"胜 {exp_p0}-{exp_p1}"
            elif score < 0:
                outcome = f"负 {exp_p0}-{exp_p1}"
            else:
                outcome = "平 5-5"
            print(f">> 预期结果（双方最优）: {outcome}  (牌差={score:+d})")

            ok = input(f"是否按此下法进行？[Y/n]: ").strip().lower()
            if ok in ('n', 'no', '不'):
                print("你的手牌:")
                for i, card in enumerate(st.hands[0]):
                    print(f"  [{i}] {card}")
                print("棋盘位置:")
                print("  1 2 3")
                print("  4 5 6")
                print("  7 8 9")
                ci = int(input("选择手牌编号: ").strip())
                pos = int(input("选择位置(1-9): ").strip())
                r, c = (pos - 1) // 3, (pos - 1) % 3
                move = (ci, r, c)

            st = st.apply(move)
        else:
            print("对手的回合。请输入对手下的牌和位置。")
            print("对手手牌:")
            for i, card in enumerate(st.hands[1]):
                print(f"  [{i}] {card}")
            print("棋盘位置:")
            print("  1 2 3")
            print("  4 5 6")
            print("  7 8 9")
            ci = int(input("对手手牌编号: ").strip())
            pos = int(input("位置(1-9): ").strip())
            r, c = (pos - 1) // 3, (pos - 1) % 3
            st = st.apply((ci, r, c))

        print()
        st.show()

    print("\n" + "=" * 50)
    p0c, p1c = st.count()
    if p0c > p1c:
        print("结果: 你赢了！")
    elif p1c > p0c:
        print("结果: 你输了。")
    else:
        print("结果: 平局。")
    print(f"最终比分: 你 {p0c} - {p1c} 对手")


if __name__ == '__main__':
    main()
