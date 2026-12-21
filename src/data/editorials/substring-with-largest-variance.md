The variance of a string is the largest difference between the occurrence counts of any two characters present in it. We need the maximum variance over all substrings of `s`, where `s` can have `10^4` characters. Enumerating every substring and counting its letters is `O(n^2)` or worse and is the naive trap. The alphabet has only 26 letters, which is the small parameter to exploit.

## The key observation

Fix an ordered pair of distinct letters `(a, b)`. For any substring containing both, its contribution to the variance in this direction is `count(a) - count(b)`. The overall answer is the maximum of this quantity over all ordered pairs and substrings. For one pair, a Kadane-style scan finds the best substring in linear time: keep the number of `a`s since the last `b`, and the best valid difference ending at the current position.

## Approach

- For each ordered pair `(a, b)` of distinct letters, set `free = 0` (the `a`s since the last `b`) and `best = -infinity` (no valid substring has ended yet).
- Scan `s`: on `a`, increment both `free` and `best`.
- On `b`, set `best = max(best - 1, free - 1)` and reset `free = 0`.
- Ignore every other letter.
- After each character, update the global answer with `best`.
- Return the largest `best` seen.

```text
ans = 0
for each ordered pair (a, b) of distinct letters:
    free = 0
    best = -infinity
    for c in s:
        if c == a:
            free = free + 1
            best = best + 1
        else if c == b:
            best = max(best - 1, free - 1)
            free = 0
        ans = max(ans, best)
return ans
```

The invariant is that `best` is the maximum `count(a) - count(b)` over substrings ending at or before the current position that contain at least one `b`, while `free` is the number of `a`s since the last `b`. On an `a`, every candidate is extended and gains one. On a `b`, a candidate either extends a previous valid substring, losing one, or starts fresh after the previous `b`, taking all `free` accumulated `a`s and this `b`. Other letters do not change either count and can be included for free. Requiring a `b` avoids counting substrings that contain only one distinct letter as positive variance, matching the problem's convention. Every substring with both letters is considered for its ordered pair, so the maximum over pairs is the largest variance.

## Complexity

- **Time:** `O(26^2 n)` - 650 ordered pairs, each scanned once; this is `O(n)` with a fixed alphabet constant.
- **Space:** `O(1)` extra.

## Edge cases

- A single character: no pair has both letters, so the answer is `0`.
- All characters distinct, as in `abcde`: every difference is at most zero, so the answer is `0`.
- One letter repeated: the answer is `0`.
- Alternating letters: the best substring may drop an early minority letter to improve the difference.
- A pair where `b` appears first: `best` starts negative but can recover after more `a`s.
- Long strings: the sentinel must be below any possible difference, such as `-n` or negative infinity.
