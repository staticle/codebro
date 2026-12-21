The array holds distinct positive integers, and the target order is ascending digit sum with ties broken by value. We must return the minimum number of arbitrary swaps that realizes it. With `n` up to `10^5`, the naive trap is to simulate swaps - adjacent-swap counting is `O(n^2)` inversions, and even a "swap the misplaced element where it belongs" greedy needs a cycle argument to be proven minimal.

## The key observation

Distinct values mean the target arrangement is unique, so the current array defines a permutation: position `i` holds the element whose target position is some `p[i]`. A permutation decomposes into disjoint cycles, and a cycle of length `L` is fixed with exactly `L - 1` swaps. Total swaps = `n - number of cycles`.

## Approach

Compute each element's key `(digit sum, value)`, sort pairs to get the target order, and map each value to its target index. Then walk the permutation: every unvisited index starts a new cycle, so decrement the answer and mark the cycle by following `pos[nums[j]]` until it returns.

```text
key(x) = (digit_sum(x), x)
target = sort(nums by key)
pos = { value: index in target }        # values are distinct

vis = [false] * n
ans = n
for i in 0 .. n-1:
    if not vis[i]:
        ans -= 1
        j = i
        while not vis[j]:
            vis[j] = true
            j = pos[nums[j]]
return ans
```

Starting from `n` and subtracting one per cycle gives `n - c` directly. The inner walk is correct because `pos[nums[j]]` is exactly where the element at `j` must go; following it visits precisely the cycle containing `j`, and marking prevents a second visit. Minimality: each swap can increase the number of cycles of the permutation by at most one, and the sorted array has `n` cycles, so at least `n - c` swaps are needed; rotating a cycle of length `L` through one position realizes it in `L - 1`. Summing gives the bound exactly.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the cycle walk.
- **Space:** `O(n)` for the target order, the position map and the visited array.

## Edge cases

- Already in target order: `n` cycles, answer 0.
- `n = 1`: answer 0.
- Equal digit sums: the value tie-break decides; since values are distinct, the order is total.
- A single 2-cycle: one swap.
- Values up to `10^9`: digit sum is at most 81, no overflow concern.
