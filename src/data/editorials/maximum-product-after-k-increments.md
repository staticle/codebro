You have a non-negative array `nums` and `k` increments to distribute (at most one per operation, on any element). Maximize the product of the array afterwards and return it modulo `10^9 + 7` - but the modulo applies only after the maximum is found. With `n, k <= 10^5` and values up to `10^6`, the traps are piling all increments onto the largest element (wrong: for a fixed sum the product grows when the factors are balanced) and multiplying everything into a fixed-width integer without taking the modulo along the way.

## The key observation

Suppose two elements satisfy `a <= b` and an increment is available. Incrementing `a` multiplies the product by `(a+1)/a` and incrementing `b` by `(b+1)/b`; the first is at least as large exactly when `b >= a`. So there is always an optimal solution that increments a current minimum, and repeating that choice is optimal by induction on `k`. A min-heap makes the choice cheap.

## Approach

Push every element into a min-heap. Repeat `k` times: pop the minimum and push it back incremented. Then multiply all elements modulo `10^9 + 7`.

```text
h = min-heap of nums
repeat k times:
    x = h.pop()
    h.push(x + 1)
ans = 1
for x in h:
    ans = (ans * x) mod (10^9 + 7)
return ans
```

The exchange argument above is the invariant: after each operation the heap holds a multiset that can be extended to an optimal final array with the remaining increments. Choosing among equal minima is irrelevant because they are interchangeable. Using all `k` increments never hurts, since values are non-negative and an increment cannot decrease the product. At the end no increments remain, so the heap's product is the maximum. Note that maximizing before taking the modulo matters: the comparison must happen on the true values, which the heap does implicitly, while the modulo is applied only in the final product pass.

## Complexity

- **Time:** `O((n + k) log n)` - one heapify plus `k` pop/push pairs, then a linear product pass.
- **Space:** `O(n)` for the heap.

## Edge cases

- A zero absorbs increments first: `[0,4]` with `k = 5` becomes `[5,4]`, product `20`.
- If `k` cannot raise a zero above zero, the product is `0`.
- `k` larger than the gaps: values level out and the product is spread evenly.
- One element: the answer is `nums[0] + k`.
- Large products: take the modulo on every multiplication.
- All values already positive: the heap still balances the smallest, which is optimal.
