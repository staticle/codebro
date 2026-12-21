Same waviness definition as the easy version, but now `num1, num2 <= 10^15`, so iterating the range is impossible. The reference computes a prefix function with digit DP and subtracts: `calc(num2) - calc(num1 - 1)`.

## Approach

`calc(x)` totals the waviness of every number in `[0, x]` with a digit DP over the string of `x`. State: `(pos, prev2, prev1, started, limit)` - the last two digits placed (sentinel `10` for "not yet placed"), whether the number has started (leading zeros still pending), and whether the prefix is tight to `x`. Each call returns a pair `(count, waviness)`: how many numbers the state completes to, and their total waviness. Placing digit `d` after two known digits adds `1` to the local score exactly when `prev1` is a strict peak or valley of the triple `(prev2, prev1, d)`, and this contribution is summed over completions as `wav += w + c * add`. Before the number starts, sentinels stay `10` so the first real digit never scores; the sentinel check `prev2 != 10` keeps the second digit scoreless too.

```text
calc(x):
    if x < 0: return 0
    s = str(x)
    dfs(pos, prev2, prev1, started, limit):   # memoized
        if pos == len(s): return (started, 0)
        up = digit(s[pos]) if limit else 9
        cnt = wav = 0
        for d in 0..up:
            nlimit = limit and d == up
            if not started:
                (ns, np2, np1) = (0, 10, 10) if d == 0 else (1, 10, d)
                add = 0
            else:
                (ns, np2, np1) = (1, prev1, d)
                add = 1 if prev2 != 10 and prev1 is strict extremum of (prev2, prev1, d) else 0
            (c, w) = dfs(pos+1, np2, np1, ns, nlimit)
            cnt += c
            wav += w + c * add
        return (cnt, wav)
    return dfs(0, 10, 10, 0, True)[1]

return calc(num2) - calc(num1 - 1)
```

The invariant: every digit placement contributes the waviness of the triple ending at it exactly once, and `wav` accumulates that over all completions, so `calc(x)` is the exact total over `[0, x]`. Prefix subtraction yields the open range; the `started` flag makes `0` count zero and keeps leading zeros scoreless.

## Complexity

- **Time:** `O(D * 11 * 11 * 2 * 10)` memo states with `D <= 16` - a few hundred thousand operations per `calc`.
- **Space:** `O(D * 11 * 11 * 2)` memo entries.

## Edge cases

- `num1 = 1`: `calc(0)` must return `0`, guarded by the `x < 0` check and the `started` flag.
- The memo key must include `limit` - tight states are unique per path, free states are shared.
- Sentinel `10` must be distinct from digit `9`; reusing `9` would invent fake peaks.
- Two-digit numbers never score, even inside the tight prefix.
- Totals for `10^15` exceed 32-bit ints; accumulate in 64-bit.