We want the length of the shortest sequence over the alphabet `1..k` that is not a subsequence of `rolls`. With `n` and `k` up to `10^5`, the naive traps are fatal: there are `k^m` sequences of length `m`, so checking them one by one is exponential, and even one subsequence check costs `O(n)`. The escape is that only the length is asked for, and subsequence matching has a clean greedy structure: to embed a sequence, take each symbol as early as possible, so the array can be summarized by how many times it can serve an arbitrary sequence.

## The key observation

Split `rolls` greedily into consecutive blocks that each contain all `k` values: scan left to right with a set of seen values, and whenever the set reaches size `k`, close a block and clear it. Let `q` be the number of closed blocks. Then every sequence of length `q` is a subsequence - embed its `i`-th symbol inside block `i`, which contains every symbol and lies before block `i+1` - while some sequence of length `q+1` is not.

The upper bound is built from the right, matching at latest positions. The last symbol is a value missing from the leftover suffix. Then repeatedly take the value whose last occurrence in the current window is leftmost, prepend it, and shrink the window to just before that occurrence. The chunk just skipped contains every value (each value's last occurrence lies in it), so it contains at least one complete block, and each step strictly decreases the number of blocks left of the window. After `q` steps no block remains, some value is missing there, and it is prepended as well. That sequence of length `q+1` cannot be embedded.

## Approach

- Start with `ans = 1` and an empty set.
- For each `v` in `rolls`, add `v` to the set; when the set reaches `k` elements, increment `ans` and clear it.
- Return `ans`.

```text
ans = 1
seen = {}
for v in rolls:
    seen.add(v)
    if |seen| == k:
        ans += 1
        seen.clear()
return ans
```

So `ans` is one plus the number of complete blocks - the universality index of the array plus one.

## Complexity

- **Time:** `O(n)` - a single pass; set operations are `O(1)` expected.
- **Space:** `O(k)` for the set.

## Edge cases

- `k = 1`: every roll closes a block, so the answer is `n + 1` (`[x]` already forces `[x, x]`).
- A value that never appears: no block ever closes and the answer is `1`.
- Repeated values inside a block are absorbed by the set.
- Values appearing many times per block do not extend the answer - only complete blocks count.
