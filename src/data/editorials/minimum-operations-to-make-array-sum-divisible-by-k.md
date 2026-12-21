The only operation is decrementing one element, so it changes the array sum by exactly `-1`. The trap is to simulate decrements or to reason element by element: with `nums[i]` up to `1000` and the sum up to `10^6`, a simulation is wasteful, and the elements themselves never matter - only their total does.

## The key observation

After `q` operations the sum is `S - q`. It is divisible by `k` exactly when `q ≡ S (mod k)`. The smallest non-negative such `q` is `S % k`, and it is always feasible: `S % k <= S`, so there are enough units to remove (when `S < k` the array can simply be zeroed, whose sum `0` is divisible by `k`).

## Approach

- Compute `S = sum(nums)`.
- Return `S % k`.

```text
S = sum(nums)
return S % k
```

Every operation reduces the sum by one, so any sequence of `q` operations ends with sum `S - q`. That sum is divisible by `k` iff `q` is congruent to `S` modulo `k`; among non-negative integers the least such `q` is `S % k`, so no sequence can use fewer operations. Conversely, `S % k` decrements distributed over the elements realize that count, so the bound is attained.

## Complexity

- **Time:** `O(n)` - one sum.
- **Space:** `O(1)`.

## Edge cases

- Already divisible: returns `0`.
- `k = 1`: every sum is divisible, returns `0`.
- `sum < k`: returns the whole sum (e.g., `[3, 2]` with `k = 6` gives `5`, ending at `[0, 0]`).
- Single element: the same formula applies.
- `k` larger than the sum: the remainder is the sum itself, and zeroing the array is the cheapest way.
- Multiple elements: the decrements never interact, so the whole remainder can be paid from any one element.
- The remainder is computed on the total, so the distribution of values across indices is irrelevant.
