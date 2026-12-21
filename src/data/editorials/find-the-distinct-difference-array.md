For each index `i` we need `diff[i]` = (number of distinct values in the prefix `nums[0..i]`) minus (number of distinct values in the suffix `nums[i+1..n-1]`). With `n <= 50` and values bounded by 50, the naive solution is tempting: for every `i`, build a prefix set and a suffix set from scratch. That is $O(n^2)$ and passes, but it throws away the only structure worth noticing - as `i` advances by one, the prefix gains exactly one element and the suffix loses exactly one. The trap is the index shift in the suffix term: `diff[i]` uses the suffix starting at `i + 1`, not at `i`, and the suffix at `n` is empty.

## Approach

Two passes over the array, both reusing a single set.

First, precompute suffix distinct counts right-to-left into an array `suf` of length `n + 1`, with `suf[n] = 0` for the empty suffix. For `i` from `n - 1` down to `0`, add `nums[i]` to the set and store `suf[i] = set.size`. Now `suf[i]` is exactly the number of distinct values in `nums[i..n-1]`.

Second, clear the set and scan left-to-right for the prefix. At index `i`, add `nums[i]` and set `ans[i] = set.size - suf[i + 1]`.

```text
suf = array of n + 1 zeros
s = empty set
for i from n - 1 down to 0:
    s.add(nums[i])
    suf[i] = size(s)

s.clear()
ans = array of n zeros
for i from 0 to n - 1:
    s.add(nums[i])
    ans[i] = size(s) - suf[i + 1]
return ans
```

The suffix invariant follows by induction from the right: the suffix at `i` is the suffix at `i + 1` plus the element `nums[i]`, and a set's size updates exactly to the distinct count of that union. The prefix set after iteration `i` is, by the same argument from the left, the set of `nums[0..i]`. So `ans[i]` is literally the definition: prefix distinct minus suffix distinct. When `i = n - 1`, `suf[n]` is 0 because the suffix is empty - which is what the problem's note about `i > j` describes.

## Complexity

- **Time:** $O(n)$ expected - two linear passes with hash-set insertions.
- **Space:** $O(n + u)$ - the `suf` and `ans` arrays plus the sets, where `u <= 50` is the number of distinct values.

## Edge cases

- Single element: `ans[0] = 1 - 0 = 1`.
- All values equal, e.g. `[5, 5]`: the prefix stays at size 1 while the suffix drops to 0, giving `[0, 1]`.
- All distinct, e.g. `[1, 2, 3]`: `[1-2, 2-1, 3-0] = [-1, 1, 3]`.
- A value present on both sides of the split is counted once on each side - the sets are independent, so it does not cancel out.
- Duplicates inside one side collapse to a single count.
- The last index always subtracts an empty suffix.
