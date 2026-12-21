Rearrange `nums` in any order to maximize the alternating score `arr[0]^2 - arr[1]^2 + arr[2]^2 - ...`. With `n <= 10^5`, trying arrangements is impossible, and even dynamic programming over orderings is absurd - the score depends on nothing but which values land on even indices and which on odd ones. The traps are sign confusion (negative values are irrelevant once squared) and off-by-one on odd lengths, where the plus signs outnumber the minus signs.

## The key observation

Squares erase signs, so only magnitudes matter. After rearranging, exactly `ceil(n/2)` values sit on `+` positions and `floor(n/2)` on `-` positions, and any such assignment is achievable. The score is therefore maximized by giving the largest squares to the plus slots and the smallest to the minus slots.

## Approach

The reference solution is a sort and a split:

1. Replace every element by its square.
2. Sort ascending.
3. Let `m = n // 2`. Subtract the first `m` elements and add the rest.

```text
nums = [x * x for x in nums]
sort nums ascending
m = n // 2
ans = 0
for i, x in enumerate(nums):
    ans += -x if i < m else x
return ans
```

Correctness: with the squares sorted ascending, the smallest `m = floor(n/2)` values occupy the minus positions and the largest `n - m = ceil(n/2)` the plus positions - exactly the optimal assignment from the key observation, since any value moved from a minus slot to a plus slot and swapped with a smaller one strictly increases the score unless the sets are already the top and bottom halves. For even `n` the halves are equal; for odd `n` the middle element is the smallest of the plus group, which is correct because index `0` is a plus position and there is one more plus than minus slot. Enumerating in sorted order with the sign flip at `m` realizes the sum directly.

## Complexity

- **Time:** `O(n log n)` - the sort dominates.
- **Space:** `O(n)` for the squared copy, or `O(1)` extra if squared in place.

## Edge cases

- `n = 1`: `m = 0`, everything is added; the answer is the single square.
- Odd `n`: the middle-largest square joins the plus group, not the minus group.
- Negative values: squared first, so `-4` behaves like `4`.
- Zeros: contribute nothing to either side.
- All elements equal: the score is `0`, since plus and minus groups hold equal values.
- Squares reach `(4 * 10^4)^2 = 1.6 * 10^9` and sums reach about `1.6 * 10^14`; accumulate in 64-bit integers.
