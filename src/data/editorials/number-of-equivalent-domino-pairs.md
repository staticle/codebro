Count index pairs `i < j` where the two dominoes are equal up to rotation. With up to $4 \cdot 10^4$ dominoes, checking every pair is about $8 \cdot 10^8$ comparisons - too slow. The values are only 1 through 9, so each domino has a tiny canonical form, and equivalent dominoes can be counted together.

## The key observation

`[a, b]` and `[c, d]` are equivalent exactly when their sorted pairs match: `(min(a,b), max(a,b)) == (min(c,d), max(c,d))`. Since both components are in `[1, 9]`, the sorted pair encodes as a single integer `min * 10 + max`, which lies in `[11, 99]` - a 100-slot array instead of a hash map.

## Approach

- Keep `cnt[key]`, the number of earlier dominoes with that canonical key.
- For each domino, compute `key = a < b ? a * 10 + b : b * 10 + a`.
- Add `cnt[key]` to the answer - each earlier equivalent domino forms one new pair.
- Increment `cnt[key]`.

```text
cnt = array of 100 zeros
ans = 0
for each [a, b] in dominoes:
    key = a * 10 + b if a < b else b * 10 + a
    ans += cnt[key]
    cnt[key] += 1
return ans
```

Equivalence is exactly equality of the canonical key, because the key stores the two values in sorted order and rotation is the only allowed change. When processing domino `j`, `cnt[key]` equals the number of indices `i < j` equivalent to it, so `ans` accumulates every pair exactly once - attributed to its later element - and no pair is counted twice.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` work per domino.
- **Space:** `O(1)` - 100 counters (the Python version uses a `Counter`, with the same bound).

## Edge cases

- `[1,1]` pairs only with another `[1,1]`.
- No duplicates: the answer is 0.
- All identical: `n * (n - 1) / 2`, at most about $8 \cdot 10^8$ - it fits a signed 32-bit integer, but answers near the limit are why 64-bit is safer in some languages.
- `[[1,2],[2,1],[3,4],[5,6]]` gives 1.
- `[[1,2],[1,2],[1,1],[1,2],[2,2]]` gives 3.
