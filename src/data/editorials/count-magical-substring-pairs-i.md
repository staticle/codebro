Count triplets `i <= j < k` where the substrings `s[i..j]` and `s[j+1..k]` contain the same number of distinct characters. With `n <= 2000`, enumerating all triplets and recounting distinct characters is `O(n^3)` or worse; the intended bound is `O(n^2)`.

## The key observation

Fix the split point `j`. Then `s1` always ends at `j` and `s2` always starts at `j+1`. Moving `i` leftwards only adds characters, so the distinct count of `s1` is non-decreasing as the left end moves left; the same is true of `s2` as `k` moves right. A histogram of how many left choices produce each distinct count therefore lets each right choice be matched in constant time.

## Approach

- For every `j` from `0` to `n-2`:
  - Extend `i` from `j` down to `0`, maintaining the set of characters in `s[i..j]`, and increment `hist[distinct count]`.
  - Extend `k` from `j+1` to `n-1`, maintaining the set of characters in `s[j+1..k]`, and add `hist[distinct count]` to the answer.
- Return the total.

```text
ans = 0
for j in 0..n-2:
    seen1 = {}; hist = [0]*27
    for i in j down to 0:
        seen1.add(s[i]); hist[|seen1|] += 1
    seen2 = {}
    for k in j+1..n-1:
        seen2.add(s[k]); ans += hist[|seen2|]
return ans
```

For a fixed `j`, the first loop records exactly one entry per left endpoint `i`, keyed by the distinct count of `s[i..j]`. The second loop, for each `k`, adds the number of left endpoints whose substring has the same distinct count as `s[j+1..k]`, so every triplet `(i, j, k)` is counted once at its own `k`. Each triplet has a unique split `j`, the boundary between its two substrings, so summing over all `j` neither misses nor double counts. The alphabet is fixed at 26 letters, so all set operations are `O(1)`.

## Complexity

- **Time:** `O(n^2)` - for each of `n-1` splits, the two scans together touch each index once.
- **Space:** `O(1)` extra - two sets of at most 26 characters plus a 27-entry histogram.

## Edge cases

- A single repeated character: every substring has one distinct character, so all triplets count.
- All distinct characters: the distinct counts are the substring lengths, so only equal-length substrings pair.
- `n = 2`: the only triplet is `(0, 0, 1)`.
- The total can approach `n^3/6`, about `1.3 * 10^9` at `n = 2000`, so use a wide accumulator.
- Runs of identical letters are handled by set semantics, not by positions.
