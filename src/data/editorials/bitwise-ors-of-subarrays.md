Count the distinct values of bitwise OR over all non-empty subarrays. There are $O(n^2)$ subarrays, and with $n = 5\cdot10^4$ that is over a billion ORs, so enumerating them is out. The saving fact is that OR only ever sets bits: as a subarray grows leftward from a fixed right end, its OR changes at most once per bit, so there are at most 31 distinct ORs ending at any position.

## The key observation

For each right endpoint `i`, keep the set `S` of ORs of all subarrays ending at `i`. Any such subarray either is `[i]` alone, with OR `arr[i]`, or is a subarray ending at `i-1` extended by `arr[i]`, with OR `y | arr[i]` for some `y` in the previous set. So `S` can be rebuilt from the previous set in time proportional to its size, and the size is bounded by the number of bits: extending leftward can only add bits, and each distinct value in `S` differs from the others by at least one bit. With values below $2^{30}$, `|S| <= 31`.

## Approach

- Keep `ans`, a set of every OR seen so far, and `S`, the ORs of subarrays ending at the previous index.
- For each `x` in `arr`, build the new `S = { x | y : y in S } ∪ { x }`.
- Merge the new `S` into `ans`.
- Return the size of `ans`.

```text
ans = empty set
S = empty set
for x in arr:
    S = { x | y for y in S } ∪ { x }
    ans = ans ∪ S
return |ans|
```

By induction, `S` after processing index `i` is exactly the set of ORs of subarrays ending at `i`: the base case is empty before the first element, and the step partitions those subarrays into the singleton `[i]` and extensions of subarrays ending at `i-1`. Because every subarray has a unique right endpoint, the union `ans` collects each subarray's OR exactly once, so its cardinality is the number of distinct ORs. The bound on `|S|` is what makes this fast: as the left end moves left the OR only gains bits, so the chain can take at most 31 distinct values for 30-bit integers.

## Complexity

- **Time:** `O(n · B)` with `B <= 31` bits - each step processes at most `B` values.
- **Space:** `O(n · B)` in the worst case for the answer set, plus `O(B)` for the rolling set.

## Edge cases

- `[0]`: `S = {0}`, answer `1`.
- Repeated elements: sets deduplicate, e.g. `[1,1,2]` gives `3`.
- Zeros never add bits, so long runs collapse to a single value.
- Powers of two like `[1,2,4]` combine into many values (`6` distinct).
