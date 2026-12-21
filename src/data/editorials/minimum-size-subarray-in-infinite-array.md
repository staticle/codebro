`infinite_nums` is `nums` repeated forever; return the length of the shortest contiguous subarray with sum exactly `target`, or `-1`. With `target` up to `10^9`, the infinite array cannot be materialized. Every entry is positive, which drives the solution: sums strictly grow as a window expands.

## The key observation

Let `s = sum(nums)` and `n = nums.length`. Any `n` consecutive elements of `infinite_nums` form a rotation of `nums`, so they sum to exactly `s`. A block of `q * n` consecutive elements therefore sums to `q * s`, and a block for `target = q * s + r` (with `0 <= r < s`) is `q * n` elements plus a block of sum `r`. So we strip `q = target // s` full copies, solve for the remainder inside two copies of `nums`, and add `q * n` back.

## Approach

- Compute `s` and `n`. If `target > s`, set `a = n * (target // s)` and `target %= s`. If the remainder is `0`, the remaining search finds a window of length `0` and the answer is `a`; if `target == s`, return `n`.
- Scan `nums` with prefix sums and a map from prefix value to its latest index, seeded with `{0: -1}`; `pre` is the prefix sum through `i`.
- A window ending at `i` inside the first copy: if `pre - target` was seen at `p`, its length is `i - p`.
- A window crossing the boundary, starting at `i + 1` and ending at `p` of the next copy: its sum is `(s - pre) + P[p]`, so look up `pre - (s - target)` at `p`; its length is `n - (i - p)`.
- Track the minimum `b`; return `a + b`, or `-1` if no window exists.

```text
s = sum(nums); n = len(nums); a = 0
if target > s:
    a = n * (target // s)
    target = target % s
if target == s: return n
pos = {0: -1}; pre = 0; b = infinity
for i, x in enumerate(nums):
    pre += x
    if pre - target in pos: b = min(b, i - pos[pre - target])
    if pre - (s - target) in pos: b = min(b, n - (i - pos[pre - (s - target)]))
    pos[pre] = i
return -1 if b == infinity else a + b
```

Stripping copies is exact: because entries are positive, any block shorter than `q * n` sums to less than `q * s`, so the shortest block for `q * s + r` is `q * n` plus the shortest block for `r`. In the doubled array every window of length below `n` with sum `target` is found by one of the two lookups: if it ends in the first copy it is the first case, otherwise it starts at `i + 1` and ends at `p + n`, which is the second case. Taking the minimum yields the shortest remainder window, and adding the stripped length is optimal.

## Complexity

- **Time:** `O(n)` - one pass with constant work per index.
- **Space:** `O(n)` for the prefix map.

## Edge cases

- `target` smaller than `s`: the stripping step is skipped.
- `target` a multiple of `s`: the answer is `n * target / s`.
- No subarray sums to `target` (e.g. all entries even, `target` odd): `-1`.
- `nums` of length 1: every window is a repeat of that element, so only multiples of it are reachable.
- `target == s`: exactly one copy is needed, returned directly.
