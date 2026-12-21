A row of at most 16 colored balls and a hand of at most 5. Each move inserts one hand ball anywhere, then every maximal group of three or more equal colors is removed, repeatedly, until no group remains. Return the minimum number of insertions that empties the board, or -1. The small bounds are the hint: this is a search problem. Greedy insertion (always complete a pair) can fail, and plain DFS without deduplication re-explores the same boards endlessly.

## Approach

Breadth-first search over `(board, remaining hand)` states, where depth is the number of balls used.

- Start the queue with `(board, hand)`.
- Pop a state; if the board is empty, return `len(hand) - len(remaining)`, the number of balls already inserted.
- For each distinct color in the remaining hand, remove one copy and try every insertion position (each gap from just after the first ball to the right end).
- At each position, insert the ball, then repeatedly delete all runs of length at least 3 until the board stops changing; a removal can bring two equal groups together and trigger a cascade.
- If the resulting board was not visited, mark it and enqueue it with the reduced hand.
- If the queue empties, return -1.

The reference implementation performs the cascade with a regular expression matching `[BGRWY]{3,}`, applied until the board length stops changing, and iterates over `set(balls)` so identical hand balls are not tried twice.

```text
queue = [(board, hand)]
visited = {}
while queue not empty:
    (state, balls) = pop front
    if state == "": return len(hand) - len(balls)
    for color in distinct(balls):
        rest = balls minus one color
        for i in 1..len(state):
            s = state[0:i] + color + state[i:]
            repeat:
                s = delete every run of >= 3 equal colors in s
            until s stops changing
            if s not in visited:
                visited.add(s)
                push (s, rest)
return -1
```

Every transition inserts exactly one held ball and applies the forced cascade, so each BFS path is a legal play and its depth is the number of balls used; reaching the empty board proves that many suffice. Conversely, any winning play is a sequence of such insertions and appears as a path up to the visited pruning, which prevents cycles and repeated expansion of the same board string. Because every edge costs one ball, BFS processes states in nondecreasing depth, so the first empty board popped has the minimum number of insertions. The hand is carried with each queued board, and a transition consumes exactly the color it inserts.

## Complexity

- **Time:** `O(S * C * L^3)` - for each of `S` reachable states, at most `C <= 5` colors times `L <= 16` positions, and a cascade costs `O(L^2)` in the worst case.
- **Space:** `O(S * L)` - the queue and visited set hold board strings of length at most `L`, plus the remaining hand.

## Edge cases

- `board = "G", hand = "GGGGG"`: 2, because two inserted balls complete the group.
- Impossible cases such as `"WRRBBW"` with `"RB"` return -1.
- Hand colors that never match the board are simply never chosen.
- Duplicate hand balls are tried once per state thanks to the distinct-color loop.
- A single insertion can clear the board, and a cascade can clear several groups in a row.
- The initial board has no group of three or more, by the constraints.
