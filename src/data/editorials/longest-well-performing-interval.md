Given `hours`, find the longest interval in which the number of days worked more than 8 hours strictly exceeds the number of other days. With `n <= 10^4`, checking every interval is $O(n^2)$ - borderline - and binary-searching a length is tempting but the predicate is not monotone in the length. A prefix-sum reformulation makes it linear.

## The key observation

Map each day to `+1` for a tiring day (`hours[i] > 8`) and `-1` otherwise, and let `s[i]` be the prefix sum. The interval `(l, r]` is well-performing iff `s[r] - s[l] > 0`. For a fixed right end `r` with running sum `s`, the best left end is the earliest index whose prefix value is `s - 1`: any smaller prefix value `p < s` would have to cross `s - 1` on the way (steps are ±1), and that crossing happens no later. If `s > 0`, the whole prefix `[0, r]` works and the answer is `r + 1`.

## Approach

- Keep `pos`, a map from prefix value to its first index; `s = 0`, `ans = 0`.
- For each `i`, update `s`.
- If `s > 0`, set `ans = i + 1`.
- Else if `s - 1` was seen at `j`, set `ans = max(ans, i - j)`.
- Record `s -> i` only if absent, so the map holds first occurrences.

```text
s = 0; ans = 0; pos = {}
for i, x in enumerate(hours):
    s += 1 if x > 8 else -1
    if s > 0: ans = i + 1
    elif s - 1 in pos: ans = max(ans, i - pos[s - 1])
    if s not in pos: pos[s] = i
return ans
```

At index `i` with sum `s`, every candidate interval ending at `i` has length `i - l` for some `l` with `s[l] < s`. For any such `l`, the walk from `s[l]` to `s` crosses `s - 1` at some index `j` between them, so `i - first(s-1) >= i - j >= i - l`: checking the first occurrence of `s - 1` is optimal. When `s > 0`, the virtual prefix `l = -1` of value 0 works. Taking the maximum over all `i` covers every interval.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` map operations.
- **Space:** `O(n)` - at most `n + 1` distinct prefix values.

## Edge cases

- All days non-tiring: no positive interval, answer 0.
- All days tiring: the whole array, answer `n`.
- Exactly 8 hours is not tiring, because the comparison is strict.
- `[9,9,6,0,6,6,9]` gives 3, from `[9,9,6]`.
- An interval can start after an early dip; first-occurrence tracking handles that correctly.
