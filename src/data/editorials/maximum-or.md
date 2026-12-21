Multiplying an element by `2` is a left shift, and at most `k` of these operations may be applied anywhere in the array; maximize the bitwise OR of the result. With `n` up to `10^5` and `k` up to 15, the naive trap is trying every distribution of the operations - there are far too many - or recomputing the whole OR for every element after every operation. What matters is only which element receives the shifts.

## The key observation

All `k` operations belong to a single element. Splitting them between two elements cannot beat concentrating them on one of the two: the element left alone still contributes all of its bits to the OR, while the fully shifted element moves its bits higher than either partial shift did. So it is enough to try each element as the single recipient.

## Approach

- Precompute suffix ORs: `suf[i] = nums[i] | ... | nums[n-1]`, with `suf[n] = 0`.
- Sweep `i` left to right, keeping `pre = nums[0] | ... | nums[i-1]`.
- If `nums[i]` takes all `k` doublings, the array's OR becomes `pre | (nums[i] << k) | suf[i+1]`.
- Return the maximum over `i`.

```text
suf[n] = 0
for i from n - 1 down to 0:
    suf[i] = suf[i + 1] | nums[i]

ans = 0
pre = 0
for i in 0 .. n - 1:
    ans = max(ans, pre | (nums[i] << k) | suf[i + 1])
    pre = pre | nums[i]
return ans
```

The suffix array satisfies `suf[i] = nums[i] | suf[i+1]` by construction, so `suf[i+1]` is exactly the OR of everything right of `i`; symmetrically, `pre` is the OR of everything left of `i` when the candidate is evaluated. The candidate is therefore the exact final OR for the choice "double `nums[i]` `k` times" - note that `nums[i]`'s low bits are genuinely shifted away, and the expression correctly does not add them back. Taking the maximum over all `i` covers every single-recipient choice, and the concentration observation says no split allocation is better.

## Complexity

- **Time:** `O(n)` - one pass to build the suffix array, one to evaluate candidates.
- **Space:** `O(n)` for `suf`; the sweep itself is `O(1)` extra.

## Edge cases

- `n = 1`: `suf[1] = 0` and `pre = 0`, so the answer is `nums[0] << k`.
- Values up to `10^9` shifted by 15 reach about `3.3 * 10^13`, beyond 32 bits: Java uses `long`, C++ casts to `long long`, and the JS/TS reference switches to `BigInt` because the 32-bit bitwise operators would overflow.
- `k = 1`: a single doubling.
- Shifting an element whose high bits already appear elsewhere may add nothing; the maximum over candidates handles it.
- Ties between elements are irrelevant - the maximum is over candidates, not choices.
