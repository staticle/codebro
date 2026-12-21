A partition of `nums` into contiguous pieces is good when no value appears in two different pieces. With `n` up to `10^5` and arbitrary repeats, the naive trap is dynamic programming over every possible cut (`O(n^2)` transitions) or trying cut subsets. The structure collapses the problem: equal values tie positions together, and cuts are only legal between groups of tied positions.

## The key observation

For each value, all its occurrences - from the first to the last - must land in one piece, so no cut may fall inside that span. Merge overlapping spans into maximal blocks. A cut inside a block would separate two copies of some value, so it is forbidden. A cut between two blocks is always safe: no value has occurrences on both sides, since each span lies wholly inside one block. With `k` blocks there are `k - 1` internal boundaries, each independently cut or not, so the answer is $2^{k-1}$.

## Approach

Record the last index of each value. Sweep left to right keeping `j`, the right end of the current block: `j = max(j, last[x])`. Since `last[x] >= i`, `j >= i` always, and `i == j` exactly when nothing seen so far reaches beyond `i` - that is a block boundary. Count the blocks, then return $2^{k-1} \bmod (10^9+7)$ with fast exponentiation.

```text
last = map from value to its last index
mod = 10^9 + 7
j = -1; k = 0
for i, x in nums:
    j = max(j, last[x])
    if i == j:
        k += 1
ans = pow(2, k - 1, mod)
return ans
```

The sweep invariant is that `j` is the maximum last occurrence among `nums[0..i]`, so the current block is the smallest closed segment covering everything seen since the last boundary. When `i` reaches `j`, no span crosses it and the next block starts at `i+1`. This produces exactly the maximal merged blocks, and the cut argument above gives $2^{k-1}$ distinct good partitions - each boundary subset yields a different partition, and every good partition corresponds to one subset.

## Complexity

- **Time:** `O(n)` expected with a hash map for the last occurrences, plus `O(log k)` for the power.
- **Space:** `O(n)` for the map.

## Edge cases

- All values distinct: `k = n`, answer $2^{n-1}$.
- All values equal: `k = 1`, answer $2^0 = 1$ - the only good partition is the whole array.
- `n = 1`: one block, answer 1.
- Values up to `10^9`: a hash map (or coordinate compression) handles them.
- `k - 1` is never negative because `k >= 1`, so the modular power is always well defined.
