An operation adds or subtracts `value` from one element, any number of times. The MEX is the smallest missing non-negative integer, and we want to maximize it. The key constraint is `n, value <= 10^5`: simulating operations or enumerating reachable arrays is out, and sorting the values and assigning them greedily in sorted order is wrong because what matters is each value's residue class, not its magnitude.

## The key observation

Adding or subtracting `value` never changes `x mod value`, and conversely every integer with the same residue is reachable (keep adding `value` until it is non-negative and large enough). So an element with residue `r` can be turned into any one of `r, r + value, r + 2*value, ...`, and the question becomes: how far can we fill `0, 1, 2, ...` given a supply of elements per residue? Filling `0..i` uses exactly one element per number, so it needs, for every residue `r`, as many elements of residue `r` as there are numbers in `0..i` congruent to `r`.

## Approach

Count the residues, normalizing negatives with `((x % value) + value) % value` (Python's `%` is already non-negative). Then walk `i` upward: if the count for `i % value` is zero, `i` cannot be made and is the answer; otherwise spend one element and continue. At most `n` numbers can be filled with `n` elements, so the walk stops within `n + 1` steps.

```text
cnt = array of size value, all zero
for x in nums:
    cnt[((x % value) + value) % value] += 1
i = 0
while true:
    r = i % value
    if cnt[r] == 0:
        return i
    cnt[r] -= 1
    i += 1
```

The greedy is exactly the feasibility test for filling numbers in order. If it fails at `i`, any assignment filling `0..i` would need one element per number, and the numbers `0..i` contain exactly as many values of residue `r` as the greedy consumed - so it would need more elements of residue `r` than exist. No assignment can fill `0..i`, and the MEX is at most `i`. If the greedy succeeds through `i - 1`, assigning each number the element it consumed gives a valid array with MEX at least `i`. Hence the first failure is the maximum MEX.

## Complexity

- **Time:** `O(n + value + answer)` - counting plus one step per filled number, and `answer <= n`, so `O(n + value)`.
- **Space:** `O(value)` for the counts (a hash map of distinct residues would be `O(n)`).

## Edge cases

- Negative values: normalized residues are what matter; `-1` with `value = 3` behaves like residue `2`.
- `value = 1`: every element shares residue 0, so the answer is `n`.
- `nums = [1, 2, 3]`, `value = 4`: residues 1, 2, 3; `0` is missing immediately, answer 0.
- Zero itself: an element `0` is residue 0 and can cover `0`.
- Duplicate residues: extra elements queue up for later numbers in that class.
- Very large `nums[i]`: no effect beyond the residue, which is why the `10^9` bound is harmless.
