Distribute every product of each type across stores - a store holds at most one type, but any amount of it - and minimize the largest amount any store holds. `n` and `quantities[i]` reach $10^5$. The naive traps are trying to construct the distribution greedily or with DP over types and stores; neither is needed. The key is that the answer is a threshold: for a fixed cap `x`, deciding whether everything fits in `n` stores is a one-line arithmetic test, and if a cap works, every larger cap works too.

## The key observation

With cap `x`, a type of `v` products needs at least `ceil(v / x)` stores, and that many suffices - split it into chunks of at most `x`. Types are independent because each store takes one type, so cap `x` is feasible exactly when $\sum_v \lceil v/x \rceil \le n$ (surplus stores simply get 0). The left side is non-increasing in `x`, so feasibility is monotone and the smallest feasible `x` can be binary searched.

## Approach

Binary search `x` in `[1, max(quantities)]`; the answer can never exceed the maximum quantity, since one store can take a whole type. On each midpoint, count the stores required and narrow the interval: a feasible midpoint becomes the new upper bound, an infeasible one forces `left = mid + 1`.

```text
left, right = 1, max(quantities)
while left < right:
    mid = (left + right) // 2
    need = 0
    for v in quantities:
        need += ceil(v / mid)
    if need <= n:
        right = mid        # mid is feasible, try smaller
    else:
        left = mid + 1     # mid is too small
return left
```

`need(mid)` is exactly the minimum number of stores for cap `mid`, so `need(mid) <= n` iff a valid distribution whose maximum is at most `mid` exists. The predicate is monotone because raising the cap never increases any `ceil(v/x)`. The loop maintains that the answer lies in `[left, right]`: if `mid` is feasible the answer is at most `mid`, otherwise it is larger. It terminates with `left == right` at the smallest feasible value, which is the minimum possible maximum.

## Complexity

- **Time:** `O(m log 10^5)` for `m` quantities - about 17 iterations, each scanning the array.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n == m`: each type gets one store, answer `max(quantities)`.
- One type and many stores: `ceil(v / n)`.
- All quantities 1: answer 1 regardless of `n`.
- `n` larger than the total number of products: still 1, since some store must hold at least one product.
- A quantity exactly divisible by `mid`: the ceiling must not add a phantom store - integer `(v + mid - 1) / mid` handles it.
- `quantities` with a single element equal to 1: answer 1.
