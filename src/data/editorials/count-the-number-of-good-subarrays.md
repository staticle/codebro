Count subarrays containing at least `k` pairs of equal values (index pairs `i < j` with equal elements). With `n` up to `10^5`, enumerating subarrays is `O(n^2)` and recounting pairs inside each is worse; the pair count has the monotonicity that makes a sliding window work.

## The key observation

The number of equal-value pairs in a window is `sum over values C(freq, 2)`. Adding an element never decreases it and removing one never increases it. So for a fixed right end, being good is closed under extending the window to the left: once `[i, r]` is good, every `[s, r]` with `s <= i` is good too.

## Approach

Keep a window `[i, r]` with a frequency map `cnt` and `cur`, the exact pair count inside it. Extending by `x` creates one pair for each previous occurrence of `x` in the window: `cur += cnt[x]`, then `cnt[x] += 1`. Then shrink while the window would stay good after removing its leftmost element - removing one occurrence of `nums[i]` loses `cnt[nums[i]] - 1` pairs, so shrink while `cur - (cnt[nums[i]] - 1) >= k`. Finally, if `cur >= k`, the window is good and minimal, so exactly the `i + 1` starts `0..i` produce good subarrays ending at `r`.

```text
cnt = {}
ans = 0; cur = 0; i = 0
for x in nums:
    cur += cnt[x]
    cnt[x] += 1
    while cur - (cnt[nums[i]] - 1) >= k:
        cnt[nums[i]] -= 1
        cur -= cnt[nums[i]]
        i += 1
    if cur >= k:
        ans += i + 1
return ans
```

After each iteration `cur` is the pair count of `[i, r]`: an extension adds exactly the pairs formed with the new element, and a shrink removes exactly the pairs that involved the removed occurrence. The while loop removes only while the window remains good, so if `[i, r]` is good it is the smallest good window ending at `r`; every start `s <= i` gives a superset and hence a good window, while `s > i` does not. That is exactly `i + 1` good subarrays.

If `cur < k`, no window ending at `r` is good: `[i, r]` itself has fewer than `k` pairs, and every `[s, r]` with `s < i` is a subset of it. A subset of a window with fewer than `k` pairs also has fewer than `k`, since pairs only disappear when elements are removed. Summing over all right ends counts each good subarray once.

## Complexity

- **Time:** `O(n)` - each index is added once and removed at most once.
- **Space:** `O(n)` for the frequency map in the worst case (all values distinct).

## Edge cases

- All values distinct: `cur` stays 0, answer 0.
- `k` larger than any possible pair count (`C(n, 2)`): answer 0.
- All values equal, e.g. five 1s with `k = 10`: only the whole array has 10 pairs, answer 1.
- `k = 1`: counts subarrays containing at least one duplicate pair.
- Answer size: about `5 * 10^9` for `n = 10^5`, so accumulate in 64 bits (the Java signature returns `long`).
- Values up to `10^9`: the map is keyed by value, never used as an array index.
