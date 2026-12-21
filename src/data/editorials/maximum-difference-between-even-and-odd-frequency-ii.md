A substring of length at least `k` must contain some character `a` an odd number of times and another character `b` a non-zero even number of times; maximize `freq(a) - freq(b)`. The alphabet is only the digits `'0'`-`'4'`, but the string reaches `3 * 10^4`, so enumerating substrings is `O(n^2)`. Even with a window, greedily maximizing the count of one digit ignores parity and the minimum-length constraint, and the answer can be negative.

## The key observation

Fix an ordered pair `(a, b)` with `a != b`, and let `PA[i]`, `PB[i]` be prefix counts. A substring `(l, r]` scores `(PA[r] - PA[l]) - (PB[r] - PB[l]) = (PA[r] - PB[r]) - (PA[l] - PB[l])`. It is valid when `r - l >= k`, `PA[r] - PA[l]` is odd, and `PB[r] - PB[l]` is even and at least `2`. Only the parities of the left prefix matter for the first two conditions, so for each `r` we need the minimum of `PA[l] - PB[l]` over valid `l` in each of the four parity classes.

## Approach

For each of the 20 ordered pairs, scan `r` from left to right while maintaining prefix counts and a 2x2 table `t[pa][pb]` of minima. A trailing pointer `l` (initially `-1`) advances while the window is long enough and contains at least two `b`s, inserting the prefix just after `l` into the table. Then look up the complementary parities.

```text
ans = -infinity
for a in 0..4:
    for b in 0..4:
        if a == b: continue
        curA = curB = preA = preB = 0
        t = [[inf, inf], [inf, inf]]
        l = -1
        for r in 0..n-1:
            curA += s[r] == a
            curB += s[r] == b
            while r - l >= k and curB - preB >= 2:
                t[preA & 1][preB & 1] = min(t[preA & 1][preB & 1], preA - preB)
                l += 1
                preA += s[l] == a
                preB += s[l] == b
            ans = max(ans, curA - curB - t[(curA & 1) ^ 1][curB & 1])
return ans
```

At any moment `t[pa][pb]` holds the minimum of `PA[l] - PB[l]` over prefixes inserted so far with those parities. An inserted prefix had `r - l >= k` and `PB[r] - PB[l] >= 2` when inserted; both conditions only become easier as `r` grows, so every stored entry still describes a valid window. The lookup uses the parity that makes the `a` count odd and the `b` count even, and the `>= 2` entry guarantees a non-zero even count, so each candidate is a valid substring's score. Conversely, every valid substring ending at `r` has its left prefix inserted (valid left endpoints form a prefix of indices), so its score is considered. Maximizing over all `r` and all pairs gives the answer.

## Complexity

- **Time:** `O(25n) = O(n)` - 20 pairs, each scanned once.
- **Space:** `O(1)` - the table and counters.

## Edge cases

- A window of exactly `k` characters.
- `b` occurring exactly twice - the smallest non-zero even count.
- `a` occurring once - the smallest odd count.
- The answer can be negative (`"12233"` with `k = 4` gives `-1`).
- Other digits inside the substring are ignored.
- Empty parity classes keep the sentinel; the input guarantees at least one valid substring.
