A good subsequence is one where every pair of consecutive elements differs by exactly 1 in absolute value; single elements count. Sum the elements of every good subsequence of `nums`, modulo `10^9 + 7`. With `n` up to 10^5 there are up to 2^n subsequences, so enumerating them is hopeless. The useful structure is that a good subsequence is built by appending `x` to a good subsequence ending at `x - 1` or `x + 1`, which suggests aggregating by ending value instead of by index.

## Approach

Keep two maps over values: `cnt[v]` is the number of good subsequences seen so far that end in `v`, and `total[v]` is the sum of all their elements. Process `nums` left to right. For the current `x`, first account for the singleton `[x]`: `total[x] += x`, `cnt[x] += 1`. Then extend every good subsequence ending at `x - 1` by `x`: each extension adds `x` to the element sum, so `total[x] += total[x - 1] + cnt[x - 1] * x` and `cnt[x] += cnt[x - 1]`. Do the same with subsequences ending at `x + 1`. After the pass, every good subsequence is counted exactly once in `total` at its last value, so the answer is `sum(total.values()) % (10^9 + 7)`.

```text
cnt = {}, total = {}
for x in nums:
    total[x] += x
    cnt[x] += 1
    total[x] += total[x - 1] + cnt[x - 1] * x
    cnt[x] += cnt[x - 1]
    total[x] += total[x + 1] + cnt[x + 1] * x
    cnt[x] += cnt[x + 1]
return sum(total.values()) % (10^9 + 7)
```

Invariant: after processing a prefix, `cnt[v]` equals the number of good subsequences of that prefix ending in `v`, and `total[v]` equals the sum of their elements. The singleton and the two extension steps are exactly the ways to form a good subsequence whose last element is the current `x`: either it has length 1, or its previous element is `x - 1`, or `x + 1`. Nothing is removed, so older subsequences stay counted. Because every good subsequence has a unique last element and is materialized when that element is processed, the final sum over values counts each one exactly once.

## Complexity

- **Time:** `O(n)` - a constant number of map operations per element.
- **Space:** `O(d)` for the value maps, where `d` is the number of distinct values (at most 10^5 + 1).

## Edge cases

- Single element: the singleton is the only good subsequence, answer `nums[0]`.
- Duplicates: equal values at different indices are different subsequences; `[1,2,1]` gives 14.
- `x = 0`: the lookup `x - 1` must behave as 0 entries (`defaultdict` in Python; an explicit `if x > 0` in C++/Java).
- `x = 10^5`: the `x + 1` lookup is similarly out of the value range.
- Modulo: reduce as you go in fixed-width languages, and use 64-bit products for `cnt * x`.
