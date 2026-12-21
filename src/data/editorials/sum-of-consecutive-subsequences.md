We sum the values (element sums) of all non-empty subsequences of `nums` that are consecutive: adjacent differences all `+1`, or all `-1`. Indices keep their order, `n` is up to `10^5`, and the result is taken modulo `10^9+7`. The trap is the natural DP over `(index, last value, direction)`, which has `O(n * max(nums))` states - about `10^10` here - or worse, enumerating the `2^n` subsequences.

## The key observation

A consecutive subsequence of length at least two is either strictly increasing or strictly decreasing; singletons belong to neither group and can be added separately. Also, a decreasing subsequence of `nums` is an increasing subsequence of the reversed array. So it is enough to solve the increasing case in `O(n)` and run it twice, adding `sum(nums)` at the end for the singletons.

For the increasing case, charge each element to every subsequence containing it. At index `i`, let `L` be the number of increasing chains strictly to its left ending at value `nums[i]-1`, and `R` the number strictly to its right starting at value `nums[i]+1`. Choosing any left chain (or none) and any right chain (or none), minus the empty-both case, gives `(1+L)(1+R) - 1 = L + R + L*R` subsequences of length at least two through `i`, each paying `nums[i]`.

## Approach

The reference's `calc` keeps a map `cnt[v]` = number of increasing chains ending at value `v` in the prefix processed so far. When index `i-1` is consumed, every chain ending at `nums[i-1]-1` can be extended by it, plus the singleton: `cnt[x] += 1 + cnt[x-1]` for `x = nums[i-1]`; then `left[i] = cnt[nums[i]-1]`. A mirrored backward pass builds `right[i] = cnt[nums[i]+1]` with the update `cnt[x] += 1 + cnt[x+1]`.

```text
mod = 10^9 + 7

calc(nums):
    left[0..n-1], right[0..n-1]
    cnt = {}
    for i = 1 .. n-1:
        x = nums[i-1]
        cnt[x] = (cnt[x] + 1 + cnt[x-1]) mod
        left[i] = cnt[nums[i]-1]
    cnt = {}
    for i = n-2 .. 0:
        x = nums[i+1]
        cnt[x] = (cnt[x] + 1 + cnt[x+1]) mod
        right[i] = cnt[nums[i]+1]
    return sum((left[i] + right[i] + left[i]*right[i]) * nums[i]) mod

x = calc(nums)
reverse(nums)
y = calc(nums)
return (x + y + sum(nums)) mod
```

The invariant is that `cnt[v]` counts exactly the increasing consecutive chains whose boundary value is `v`: a chain ending at `v` in the forward pass, a chain starting at `v` in the backward pass. Extension by a new element `x` is valid precisely when the boundary is `x-1` (or `x+1` going right), so every chain is built from exactly its predecessor and counted once. Every length-2-or-more increasing subsequence is counted at each of its elements and only in the forward pass; decreasing ones are counted by the reversed call; length-1 ones by the final `sum(nums)`. No subsequence is counted twice because a subsequence of length at least two cannot be increasing in both the original and the reversed order.

## Complexity

- **Time:** `O(n)` expected - each element does constant map work, twice.
- **Space:** `O(n)` for the `left`/`right` arrays and the map.

## Edge cases

- `n = 1`: both passes are empty and the answer is `nums[0]`.
- Repeated values (`[3, 3]`): differences are 0, so neither pair is consecutive; only the two singletons count.
- `[1, 2]`: answer `1 + 2 + (1+2) = 6` - both singletons and the pair.
- Values are at most `10^5`, so the map could be a plain array indexed by value without changing the logic.
- Modular arithmetic must wrap after every update, including `left[i] * right[i]`.
