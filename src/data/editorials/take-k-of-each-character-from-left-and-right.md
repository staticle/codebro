`s` contains only `a`, `b` and `c`, and each minute you may remove either the leftmost or the rightmost character. Return the minimum minutes needed to have at least `k` of each character, or `-1` if that is impossible. The length can be $10^5$, so trying every split between the left and right portions is too slow: there are $O(n)$ splits and checking each one naively costs another $O(n)$.

## The key observation

Whatever you take from the ends, the characters you leave behind form one contiguous middle substring. Taking $m$ characters is feasible exactly when the untouched middle can be left in place while the characters outside it contain at least `k` copies of each of `a`, `b`, `c`. Therefore

$$
\text{minimum taken} = n - \text{maximum length of a feasible middle}.
$$

Start with the whole string outside the middle. As a sliding window absorbs characters into the middle, the outside counts decrease; a window is feasible while all three outside counts are still at least `k`.

## Approach

Count the total occurrences first. If any character occurs fewer than `k` times, no sequence of end removals can succeed, so return `-1`.

Otherwise keep `cnt` as the counts outside the window, with left pointer `j = 0`. For each right pointer `i`, add `s[i]` to the middle by decrementing `cnt[s[i]]`. If that character now has fewer than `k` outside, move `j` forward, returning `s[j]` to the outside and incrementing its count, until the deficit is repaired. Then `i - j + 1` is a feasible middle length; keep the maximum. Return `n - mx`.

```text
cnt = counts of a, b, c in s
if any cnt[c] < k: return -1
mx = 0, j = 0
for i, c in enumerate(s):
    cnt[c] -= 1
    while cnt[c] < k:
        cnt[s[j]] += 1
        j += 1
    mx = max(mx, i - j + 1)
return len(s) - mx
```

Only the count of the character just added can become invalid: before that step all three outside counts were at least `k`, and only `cnt[c]` changed. The inner loop restores exactly that count and never removes characters from the middle unnecessarily, so `[j, i]` is feasible. Sliding `j` only forward visits each possible left endpoint once, and the maximum window found is the longest feasible middle. Subtracting it from `n` gives the minimum taken.

## Complexity

- **Time:** $O(n)$ - each index enters and leaves the window at most once.
- **Space:** $O(1)$ - three counters plus a few indices.

## Edge cases

- `k = 0`: every outside count is already sufficient, the window grows to the whole string, and the answer is `0`.
- A character occurs fewer than `k` times in total: returns `-1`.
- `k` equals the length and all characters are the same: the whole string must be taken, giving `n`.
- `n = 1`: either `k = 0` and the answer is `0`, or some required character is missing and the answer is `-1`.
- Characters already balanced at the ends: the window can still span the middle, so only the necessary ends are taken.
