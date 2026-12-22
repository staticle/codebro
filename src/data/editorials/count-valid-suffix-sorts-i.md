For each `i`, sort the suffix `nums[i..]` non-increasing and leave the prefix untouched; count the indices whose result equals `target`. With `n` up to $10^5$, simulating every suffix sort is $O(n^2 \log n)$ and too slow. The key is that sorting only rearranges the suffix, so most of `target` is fixed before any comparison.

## Approach

First check that `nums` and `target` are permutations of each other by counting frequencies. If not, no suffix sort can match and the answer is 0.

Now characterize valid `i`. The untouched prefix forces `nums[0..i-1] = target[0..i-1]`, so `i` must not exceed `max_i`, the first index where the arrays differ (or `n - 1` if they are identical). On the other side, a sorted suffix is non-increasing, so `target[i..]` must be non-increasing: if `target[p-1] < target[p]` is the rightmost ascent, then `i` must be at least `p`. Scanning from the right for the first ascent gives `min_i` (0 when `target` is already non-increasing). Every `i` in `[min_i, max_i]` works: the prefix already matches, the suffix multiset matches by the permutation check, and sorting it non-increasing reproduces the non-increasing target suffix. The answer is the size of that interval, floored at 0.

```text
check nums and target have equal multisets, else return 0
max_i = n - 1
for i in 0 .. n-1:
    if nums[i] != target[i]: max_i = i; break
min_i = 0
for i from n-1 down to 1:
    if target[i-1] < target[i]: min_i = i; break
return max(max_i - min_i + 1, 0)
```

## Complexity

- **Time:** `O(n)` - one frequency pass, one prefix comparison, one right-to-left scan.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- `nums = target`: the whole interval can be valid, depending on ascents in `target`.
- `target` strictly non-increasing: `min_i = 0`.
- Different multisets: immediately 0.
- `n = 1`: one index, valid exactly when the single values match.
- Repeated values: the multiset check and the non-increasing test handle them.
