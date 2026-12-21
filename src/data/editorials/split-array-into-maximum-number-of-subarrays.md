Split `nums` into contiguous subarrays so that the sum of the subarrays' bitwise AND scores is as small as possible, and among such splits return the maximum number of pieces. The array has up to 10^5 non-negative entries. The naive trap is to maximize the piece count first and check the score afterwards; the score constraint is what pins the answer down.

## The key observation

Let `X` be the AND of the whole array. Every element contains all bits of `X`, so every subarray AND does too, meaning each score is `>= X` as an integer. Any split into `m` pieces therefore has total at least `m * X`:
- If `X > 0`, the minimum total is `X` and only a single piece can reach it (`m >= 2` gives at least `2X > X`). The answer is `1`.
- If `X == 0`, the minimum total is `0`, and a split attains it exactly when every piece has AND `0`. Then the task is to cut as many zero-AND pieces as possible.

## Approach

One left-to-right pass with a running AND. Reset the accumulator to "all ones" (`-1`) after each completed zero piece. Every completed piece increments a counter; the final, possibly incomplete piece is merged into the previous one (its AND is `0` regardless of what is appended), so it does not add a piece. If no piece ever completed, the whole array is the single piece.

```text
score = -1        // all bits set
pieces = 1        // counts completed pieces plus one
for num in nums:
    score &= num
    if score == 0:
        score = -1
        pieces += 1
return 1 if pieces == 1 else pieces - 1
```

For example, `[1, 2, 3]` has total AND `0`, but the greedy completes one zero piece at `[1, 2]` and the leftover `[3]` is non-zero, so the answer is `1`. `[1, 0, 2, 0, 1, 2]` completes three zero pieces and yields `3`.

## Correctness

When `X == 0`, a split has total `0` iff every piece has AND `0`, because scores are non-negative. Greedy cutting at the first index where the running AND becomes zero is optimal by exchange: the AND of a prefix is non-increasing, so any zero-AND first piece must end at or after that index. Cutting there and merging the rest of that piece into the next one keeps the next piece's AND at `0` (AND with anything stays `0`), so an optimal split can be transformed to start with the greedy cut without losing pieces. Induction on the suffix finishes the argument, and the trailing piece, if non-zero, can always be absorbed into the last zero piece.

When `X > 0`, every piece has positive score, so `1` is the unique optimum. The code's `pieces == 1` branch returns `1` in that case as well.

## Complexity

- **Time:** `O(n)` - a single pass.
- **Space:** `O(1)` - one accumulator and one counter.

## Edge cases

- A single zero element: one piece, AND `0`, answer `1`.
- No element zero but the total AND is zero (e.g. `[1, 2]`): the greedy still finds a zero piece.
- All elements share a bit: `X > 0`, answer `1`.
- Zeros separate runs of non-zero values and each starts a fresh accumulator.
