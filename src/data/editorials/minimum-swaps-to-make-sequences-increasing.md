Both arrays must end up strictly increasing, and the only move is swapping `nums1[i]` with `nums2[i]`, so the pair at each index stays together - only its order changes. With `n` up to `10^5`, trying every subset of swap positions is `2^n` and hopeless. A DP that only tracks the number of swaps so far also fails: whether index `i` may stay unswapped depends on whether `i - 1` was swapped.

## The key observation

A swap at `i` only affects the comparisons between `i - 1` and `i`. Once the prefix up to `i` is increasing, its cost is fully described by a single bit: was `i` swapped or not. So keep two numbers per index - `a` for the cheapest prefix ending unswapped, `b` for the cheapest ending swapped.

## Approach

- Start at index 0: `a = 0`, `b = 1` - a one-element prefix is always increasing.
- For each `i` from 1, save the previous values `x = a`, `y = b`.
- If the straight comparison fails (`nums1[i-1] >= nums1[i]` or `nums2[i-1] >= nums2[i]`), indices `i - 1` and `i` cannot share an orientation. Then the only options are swapping only `i - 1` (`a = y`) or only `i` (`b = x + 1`).
- Otherwise the straight pair is valid. Swapping neither costs `x`, and swapping both costs `y + 1` - swapping both is the same comparison as swapping neither. If the cross comparison also holds (`nums1[i-1] < nums2[i]` and `nums2[i-1] < nums1[i]`), the mixed orientations are allowed too: `a = min(a, y)` and `b = min(b, x + 1)`.
- Return `min(a, b)`.

```text
a = 0                  # cheapest prefix, last index unswapped
b = 1                  # cheapest prefix, last index swapped
for i = 1 .. n-1:
    x, y = a, b
    if nums1[i-1] >= nums1[i] or nums2[i-1] >= nums2[i]:
        a, b = y, x + 1
    else:
        b = y + 1                       # swap both
        if nums1[i-1] < nums2[i] and nums2[i-1] < nums1[i]:
            a = min(a, y)               # swap only i-1
            b = min(b, x + 1)            # swap only i
return min(a, b)
```

After processing index `i`, `a` and `b` are the minimum swaps over all orientations of the prefix `0..i` that make it strictly increasing, grouped by whether `i` is swapped. The base case holds because a single index has nothing to compare. Each transition enumerates exactly the feasible combinations of the two orientation bits: same orientation needs the straight comparison, mixed orientation needs the cross comparison, and both-swapped is feasible exactly when neither-swapped is. Hence the invariant is preserved, and the answer is the cheaper of the two final states. The statement guarantees the input is solvable, so the result is finite.

## Complexity

- **Time:** `O(n)` - one pass with constant work per index.
- **Space:** `O(1)` - four integers.

## Edge cases

- `n = 2`: one transition, both orientations are considered.
- Equal neighbours: the comparisons are strict (`>=` blocks, `<` allows), so ties force a swap exactly when they should.
- Cross-only overlap such as `nums1 = [1, 5]`, `nums2 = [4, 2]`: straight fails but swapping index 1 fixes both arrays.
- Already increasing: answer `0`.
- Large values (`2 * 10^5`) never overflow a 32-bit count; the answer is at most `n - 1`.
