The array `forts` describes positions: `1` is a fort under your command, `0` is an enemy fort, `-1` is empty ground. You may move your army from one of your forts to an empty position, and every enemy fort strictly between the endpoints is captured - but the army may travel over enemy forts *only*. Return the maximum number of enemy forts capturable, or `0` if no move is possible. The key constraint is that a move crosses one contiguous run of enemy forts between two forts, so the whole problem is a linear scan over such runs.

## The key observation

Between two consecutive non-zero forts at positions `i < j` sits a run of `j - i - 1` enemy forts. A move that captures that run must start at one endpoint and end at the other, and it is legal exactly when one endpoint is yours (`1`) and the other is empty (`-1`) - that is, the endpoint values are opposite, or their sum is `0`. Same-sign endpoints (`1` and `1`, or `-1` and `-1`) cannot produce a legal move across the run.

## Approach

The reference hops from one non-zero fort to the next:

1. Start `i = 0`, `ans = 0`.
2. If `forts[i]` is non-zero, scan `j` forward past all zeros.
3. If `j` is in bounds and `forts[i] + forts[j] == 0`, update `ans` with `j - i - 1`.
4. Set `i = j` and repeat.

Leading or trailing zeros are skipped harmlessly: with `forts[i] == 0` the check is bypassed, and with `j` running off the end the segment has no right fort.

```text
n = len(forts)
i = 0
ans = 0
while i < n:
    j = i + 1
    if forts[i] != 0:
        while j < n and forts[j] == 0:
            j += 1
        if j < n and forts[i] + forts[j] == 0:
            ans = max(ans, j - i - 1)
    i = j
return ans
```

Any legal move spans a maximal run of enemy forts bounded by two forts, and captures exactly that run's length. The scan visits every such run: after examining the run starting at `i`, it jumps to `j`, the very next non-zero fort, so no run is skipped and none is examined twice. The legality test `forts[i] + forts[j] == 0` accepts exactly opposite endpoint kinds, and the reference's symmetry means it also measures runs in the reverse direction (`-1` on the left, `1` on the right) - the length is the same, so the maximum is unaffected. Leading and trailing zero runs are ignored because they lack a fort on one side and can never be fully crossed. Taking the maximum over exactly the legal runs therefore gives the best possible capture.

## Complexity

- **Time:** `O(n)` - `i` strictly advances to `j` each iteration, and each zero is passed once.
- **Space:** `O(1)` - two pointers and the answer.

## Edge cases

- No fort of yours, or no empty position: returns `0`.
- Adjacent non-zero forts: the run length is `0`, so nothing is captured.
- Same-sign endpoints: not capturable, the run is skipped.
- Enemy run at the very start or end: ignored, no fort on one side.
- Several qualifying runs: the maximum wins.
- A single-element array: the loop ends immediately, returns `0`.
- `-1` can sit on either side; the segment length is symmetric.
