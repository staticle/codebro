Starting at any magician, you absorb their energy, teleport `k` ahead, and repeat until the next index is out of bounds - and you must take every value on the way, including negatives. The goal is the maximum total over all starting points. With `n` up to `10^5`, trying every start naively is `O(n^2 / k)` in the worst case. The structural observation is that indices split into `k` residue chains `r, r+k, r+2k, ...`, and a journey from any start is exactly a suffix of one chain. So the answer is the maximum suffix sum across all chains.

## Approach

The last `k` indices `n-k .. n-1` are exactly one endpoint per chain. For each endpoint, walk backwards by `k`, accumulating the sum; every intermediate sum is precisely the journey that starts at that index (it continues to the endpoint and stops). Track the maximum over all of them.

```text
ans = -infinity
for i in n-k .. n-1:
    s = 0
    j = i
    while j >= 0:
        s += energy[j]
        ans = max(ans, s)
        j -= k
return ans
```

Every index belongs to exactly one residue class, and each class is visited once by the outer loop, so the inner walks together touch each index exactly once. For a fixed endpoint, the partial sums enumerate all suffixes of its chain - which are all possible journeys in that chain - and the global maximum over chains is therefore the best possible journey. Initializing `ans` to `-infinity` matters because all journeys can be negative; the first update always happens at `j = n - 1`.

## Complexity

- **Time:** `O(n)` - each index is added exactly once across all backward walks.
- **Space:** `O(1)` - only the running sum and the answer.

## Edge cases

- All energies negative: the best is the least negative suffix, e.g. `[-2, -3, -1]` with `k = 2` gives `-1` (start at the last magician).
- `k = n - 1`: chains are mostly single elements or pairs.
- `k = 1`: one chain, so the answer is the maximum suffix sum, not the maximum subarray sum - a start cannot skip a negative tail.
- Mixed signs: a positive early value may be outweighed by a negative tail, which the suffix enumeration accounts for.
- `[5, 2, -10, -5, 1]` with `k = 3`: starting at index 1 gives `2 + 1 = 3`.
