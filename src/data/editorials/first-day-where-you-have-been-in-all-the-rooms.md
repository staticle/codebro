Room visits follow a deterministic rule: after visiting room `i`, an odd visit count sends you to `nextVisit[i]` (at most `i`), an even count sends you to `(i + 1) mod n`. Return the first day every room has been visited, modulo `10^9 + 7`. The trap is simulation: every return trip re-runs earlier excursions, so the answer can be exponential in `n` and no per-day loop finishes. The answer must come from a recurrence, and the modulus is the hint.

## The key observation

Rooms are entered left to right for the first time: you cannot reach room `i` before room `i - 1`. So let `f[i]` be the day of the first visit to room `i`; the answer is `f[n - 1]`, and it suffices to relate `f[i]` to `f[i - 1]`.

## Approach

- `f[0] = 0`: day 0 starts in room 0.
- For `i = 1 .. n - 1`, with `v = nextVisit[i - 1]`:
  `f[i] = (f[i - 1] + 1 + (f[i - 1] - f[v]) + 1) mod (10^9 + 7)`.
- Return `f[n - 1]`.

```text
f[0] = 0
for i in 1 .. n-1:
    v = nextVisit[i-1]
    f[i] = (2 * f[i-1] - f[v] + 2) mod (10^9 + 7)
return f[n-1]
```

Why the recurrence: room `i - 1` is first entered on day `f[i-1]`, an odd visit, so the next day - one day later - is spent in `v`. From `v` the walk must climb back to `i - 1`: the same deterministic journey that originally went from first entering `v` to first entering `i - 1`, which took `f[i-1] - f[v]` days. A room's next move depends only on the parity of its visit count, and the excursion repeats the earlier one, so the replay costs exactly that gap. The return to `i - 1` is its even visit, so one final day steps to `i`. All three pieces - the jump to `v`, the replay, the step right - are forced, and induction over `i` gives the first-visit day of every room.

## Complexity

- **Time:** `O(n)` - one recurrence per room.
- **Space:** `O(n)` for `f`, since `nextVisit` can point anywhere behind.

## Edge cases

- `n = 2`, `nextVisit = [0, 0]`: `f[1] = 2`.
- `nextVisit[i] = i`: each room is visited twice before moving on (self-loop, then right), so `f[i] = 2i`.
- Long chains where `nextVisit` jumps far back: the subtraction is taken modulo, so keep it non-negative.
- Every `nextVisit[i]` is at most `i`, so `f[v]` is always already computed.
- The answer always exists; the statement guarantees such a day.
