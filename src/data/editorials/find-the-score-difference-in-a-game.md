Score the difference between two players after `n` games, where who is active depends on two swap rules. Simulating two score variables is fine but noisy; the reference solution keeps a single signed multiplier and folds everything into one running total. The trap is rule order: both swaps can apply to the same game, and both must be applied before that game's points are credited.

## The key observation

The players only ever exchange roles, so track who is active as a sign `k`: `+1` means player one is active, `-1` means player two. Every point scored by the active player adds `k * nums[i]` to the difference. A swap is just `k = -k`. Both rules are checked before scoring: an odd `nums[i]` flips `k`, and separately, every sixth game (`i % 6 === 5` on zero-based indices) flips `k` again - even when both fire on the same game, applying both is what the rules say.

## Approach

Iterate with index. For each game: if `nums[i]` is odd, negate `k`; if `i % 6 === 5`, negate `k` again; then add `k * nums[i]` to the answer. Start with `k = 1` since player one begins active.

```text
ans = 0; k = 1
for i, x in nums:
    if x is odd: k = -k
    if i % 6 == 5: k = -k
    ans += k * x
return ans
```

## Complexity

- **Time:** `O(n)`.
- **Space:** `O(1)`.

## Edge cases

- `nums = [1]`: the odd rule flips before scoring, so player two takes the point and the difference is `-1`.
- Double swap on the same game: e.g. index `5` with odd points - two flips cancel and the original player scores; the reference applies both flips unconditionally, which is correct.
- All-even arrays: only the every-sixth rule ever changes the active player.
- Odd arrays with `n < 6`: the periodic rule never fires.
- Points are positive, so the sign of each term is entirely determined by who was active.