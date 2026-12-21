Given a string `s` and an integer `k`, we want the largest number of vowels (`a`, `e`, `i`, `o`, `u`) inside any contiguous substring of exactly length `k`. The length bound matters: with `|s|` up to $10^5$, recounting vowels for every window costs $O(nk)$ and can reach $10^{10}$ operations in the worst case. A second trap is sliding the window carelessly - updating only the entering character and forgetting to remove the one that left - which silently overcounts whenever `k > 1`.

## Approach

The reference solution is a fixed-size sliding window that maintains the vowel count incrementally:

1. Put the five vowels in a set and count vowels in the first `k` characters; that count is the initial answer.
2. For every index `i` from `k` to `n - 1`, add one if `s[i]` is a vowel and subtract one if `s[i - k]` is a vowel. The window is now `s[i-k+1..i]`.
3. Keep the maximum count seen.

```text
vowels = {a, e, i, o, u}
cnt = number of vowels in s[0..k-1]
ans = cnt
for i = k to n-1:
    if s[i] in vowels: cnt += 1
    if s[i-k] in vowels: cnt -= 1
    ans = max(ans, cnt)
return ans
```

The invariant is that at the top of iteration `i`, `cnt` is exactly the number of vowels in `s[i-k..i-1]`. It holds initially for `s[0..k-1]`. The update removes the departing character `s[i-k]` and adds the entering one `s[i]`, so the count stays exact for the shifted window. Because `ans` is the maximum over every window position and every length-`k` substring is one of those windows, the returned value is the true maximum.

## Complexity

- **Time:** $O(n)$ - each character enters and leaves the window at most once.
- **Space:** $O(1)$ - a five-element set and a few counters.

## Edge cases

- `k == s.length`: only one window exists, so the answer is the total vowel count.
- `k == 1`: the answer is 1 if any vowel is present, otherwise 0.
- No vowels at all: the count never rises above 0.
- All vowels: the answer is capped at `k`, one per window position.
- An early exit when `ans == k` is valid, but the reference does not use it.
