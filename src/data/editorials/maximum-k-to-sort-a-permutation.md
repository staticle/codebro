`nums` is a permutation of `0..n-1`, and two elements may be swapped only when their values satisfy `nums[i] AND nums[j] == k` for a fixed `k`. Return the maximum `k` that still allows sorting the array into non-decreasing order, or `0` if it is already sorted. Testing candidate values of `k` with union-find or pair graphs is the slow trap; a single bitwise scan answers it.

## The key observation

Every value that is not at its own index must move at least once, so it must take part in some swap, and both operands of a swap are supersets of `k`'s bits. Hence every bit of `k` must be present in every misplaced value: `k` is bounded by the AND of all misplaced values. That bound is reachable. Since `k` is an AND of values each at most `n - 1`, we have `k <= n - 1`, and the permutation contains every value in that range, so the value `k` itself exists somewhere in the array. For every misplaced value `v`, `k & v == k`, so value `k` can swap with anything that needs to move - a universal hub. With a hub that pairs with everybody, the three-swap trick `swap(hub, a)`, `swap(hub, b)`, `swap(hub, a)` exchanges any two values `a` and `b` without moving the hub, exactly like an empty slot, so every cycle of misplaced values can be routed home.

## Approach

- Start `ans = -1`, whose binary representation is all ones - the identity for AND.
- Scan the array; for every index with `nums[i] != i`, do `ans &= nums[i]`.
- Return `max(ans, 0)`: if nothing was misplaced, `ans` is still `-1` and the required answer is `0`.

```text
ans = -1
for i, x in enumerate(nums):
    if i != x:
        ans &= x
return max(ans, 0)
```

The upper bound is the hub-free half of the observation: any valid `k` must be a bit subset of every misplaced value, so `k <= AND`. The construction shows the AND itself is valid, so the two meet. Note that misplaced values and misplaced indices form the same set - if value `v` sits at index `i != v`, then index `v` holds some other value - so ANDing the misplaced values is equivalent to ANDing `i & nums[i]` over misplaced positions. Fixed points are deliberately excluded: a value that never moves never appears in a swap and imposes no bits on `k`.

## Complexity

- **Time:** $O(n)$ - one pass with a constant-time check and AND per element.
- **Space:** $O(1)$.

## Edge cases

- Already sorted array: `ans` stays `-1` and `max(ans, 0)` returns `0`.
- A misplaced `0` forces `k = 0`, since ANDing `0` clears every bit.
- Seeding the accumulator with `0` instead of `-1` would force the answer to always be `0`.
- ANDing fixed points would wrongly clear bits their values do not need to carry, e.g. `[0, 3, 2, 1]` must answer `1`, not `0`.
- `[3, 2, 1, 0]`: all four values are misplaced and their AND is `0`.
