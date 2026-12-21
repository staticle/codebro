Build a fence out of planks of one common height, where each fence plank is either an original plank or the sum of exactly two distinct original planks, each usable at most once. With `n <= 1000` and heights up to `10^9`, the trap is treating this as a two-pointer or sorting exercise over values: the real question is how many planks can be produced at a fixed target height, and pairs must be counted without double-using a plank.

## The key observation

Fix a target height `h`. The planks you can build at height `h` come in three disjoint flavors: an original plank of height `h`, a pair of two planks of height `h / 2`, or a pair of planks of distinct heights `x + y = h` with `x < y`. Distinct unordered value pairs summing to `h` have disjoint value sets, and no original plank can serve two flavors at once, so the counts simply add.

## Approach

- Count occurrences of each height with a frequency map.
- For every value `x` with count `v`:
  - add `v` to the tally for height `x` (singles),
  - add `v // 2` to the tally for height `2 * x` (pairs of equal planks),
  - for every other value `y > x`, add `min(v, count[y])` to the tally for height `x + y`.
- The answer is the largest tally.

```text
cnt = frequency map of planks
tally = empty map
for x, v in cnt:
    tally[x] += v
    tally[2 * x] += v // 2
    for y, v2 in cnt:
        if y > x:
            tally[x + y] += min(v, v2)
return max(tally.values())
```

For a fixed height `h`, the three loops together account for every plank buildable at `h`: singles contribute one plank each, equal-value pairs consume two planks of `h / 2`, and each unordered distinct pair contributes `min` of the two frequencies. Because those value groups are pairwise disjoint, no plank is counted twice, so the tally is exactly the maximum width achievable at that height. Taking the maximum over all candidate heights covers every fence, and the answer is never `0` since any single plank forms a fence of width `1`.

## Complexity

- **Time:** `O(D^2)` where `D <= n` is the number of distinct heights - at most `10^6` pair checks for `n <= 1000`.
- **Space:** `O(D)` for the two maps.

## Edge cases

- A single plank: answer `1`.
- No two planks (alone or summed) share a height: answer `1`, since unused planks are allowed.
- Duplicates of one height: `v // 2` pairs at `2 * x` plus singles at `x`.
- Pair sums reach `2 * 10^9`; counts stay within `n`, so plain integers suffice.
- Heights that appear as sums but not as original values still get tallied - candidates need not exist in the input.