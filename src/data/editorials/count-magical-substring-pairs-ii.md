Same counting problem as Count Magical Substring Pairs I, but `n` is now up to `10^5`, so the `O(n^2)` split enumeration is hopeless. The alphabet stays at 26 lowercase letters, which is the leverage: work per possible distinct count, not per pair of endpoints.

## The key observation

For a split `j`, the contribution is `sum_k L(k) * R(k)` where `L(k)` is the number of left substrings ending at `j` with exactly `k` distinct characters and `R(k)` is the number of right substrings starting at `j+1` with exactly `k`. If `g(r, k)` is the length of the longest suffix ending at `r` with at most `k` distinct, then the number with exactly `k` is `g(r, k) - g(r, k-1)`: suffix lengths grow one by one and the distinct count is monotone in length. Reversing the string turns prefixes starting at a position into suffixes ending at the mirrored one.

## Approach

- `calc(s)`: for each `k` from 1 to 26, run a two-pointer window keeping at most `k` distinct characters and store `f[r][k] = r - l + 1` for each right end `r`.
- Compute `left = calc(s)` and `right = calc(reversed s)`.
- For each `j`, let `r = n - 2 - j` (the mirror of `j+1`) and add `(left[j][k] - left[j][k-1]) * (right[r][k] - right[r][k-1])` for every `k`.

```text
function calc(s):
    for k in 1..26:
        cnt = [0]*26; l = 0; distinct = 0
        for r in 0..n-1:
            if cnt[s[r]]++ == 0: distinct += 1
            while distinct > k:
                if --cnt[s[l++]] == 0: distinct -= 1
            f[r][k] = r - l + 1
    return f

left  = calc(s)
right = calc(reverse(s))
ans = 0
for j in 0..n-2:
    r = n - 2 - j
    for k in 1..26:
        ans += (left[j][k] - left[j][k-1]) * (right[r][k] - right[r][k-1])
return ans
```

For each `r` and `k` the two-pointer window `[l, r]` is the longest suffix ending at `r` with at most `k` distinct characters, because the left pointer advances only when the window would exceed `k`. Suffixes of that window are exactly the suffixes ending at `r` of length at most `r-l+1`, and distinct counts are non-decreasing with length, so the number with exactly `k` is the difference of the two "at most" values. Multiplying the exact-count histograms of the left and right sides counts every pair of substrings around the split once. The mirrored index `n-2-j` is where `j+1` lands after reversal, so `right[r]` describes substrings starting at `j+1`.

## Complexity

- **Time:** `O(26n)` - 26 two-pointer passes for each `calc` call, plus `O(26n)` for the final loop.
- **Space:** `O(26n)` for the two tables.

## Edge cases

- `n = 2`: the single split counts one pair.
- All identical characters: every substring has one distinct character, so the answer is the total number of triplets.
- All distinct characters: exact counts equal lengths, so pairing is by equal length.
- The answer grows like `n^3` and exceeds 32 bits for large `n`; accumulate in 64 bits.
- `k = 26` covers the whole string; `f[r][0] = 0` makes the differences at `k = 1` correct.
