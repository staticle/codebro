Same process as version I - total `x` starts at `0`, and you may add an unused reward `v` only when `v > x` - but now `n` and the values reach `5 * 10^4`. The memoized search over `x` costs `O(M n)` states-times-values, far too slow, so the state set itself must be represented as bits and updated in bulk.

## The key observation

Every pick must exceed the running total, and the running total is at least the last picked value, so the picked values are strictly increasing. Hence each value is used at most once, duplicates are irrelevant, and processing values in ascending order loses nothing. What remains is a reachability question: which totals can be formed? Represent totals as bits of one integer `f`, with bit `x` set meaning total `x` is reachable.

## Approach

- Deduplicate and sort the rewards.
- Start with `f = 1` - only total `0` is reachable.
- For each value `v`, a reachable total `x` may take `v` exactly when `x < v`. Mask `f` to the bits below `v`, shift left by `v`, and OR the result into `f`.
- The answer is the index of the highest set bit, `f.bit_length() - 1`.

```text
f = 1
for v in sorted(distinct(rewardValues)):
    f |= (f & ((1 << v) - 1)) << v
return f.bit_length() - 1
```

The invariant is that after processing all values up to `v`, bit `x` of `f` is set exactly when `x` is achievable using a subset of those values, in increasing order, with every pick exceeding the total at the time. The transition extends each achievable `x < v` by `v`, which is precisely the legal move; masked-out bits `x >= v` are not legal, and values processed once cannot be reused. Ascending order is without loss by the monotonicity argument above, so the invariant covers every achievable total. Since the maximum value `M` is itself reachable, the highest set bit is the optimal total (and all totals stay below `2M`, so a bitset of `2M` bits is enough).

## Complexity

- **Time:** `O(d * M / w)` word operations for `d` distinct values and `M <= 10^5` bits, with `w` the machine word size - in the Python reference the big-integer operations run in optimized C.
- **Space:** `O(M)` bits for `f`.

## Edge cases

- One reward: the answer is that value.
- Duplicate values: deduplicated, since a second copy is never usable.
- `v = 1`: enables totals `1`, then any larger value on top.
- All values equal: the answer is that value.
- The maximum value is always reachable alone, so the answer is at least `M` and below `2M`.
