Merging adjacent elements with AND costs one operation and shrinks the array by one; do it at most `k` times and minimize the OR of what remains. Trying merge orders is exponential, and a greedy "merge the pair that decreases the OR most" is not optimal either. Values are below $2^{30}$, so the answer can be decided one bit at a time, most significant first.

## The key observation

Any sequence of merges is just a partition of `nums` into contiguous segments, each collapsed to its AND: a segment of length $L$ costs $L-1$ operations, so the total is $n - (\text{number of segments}) \le k$, and conversely every such partition is achievable. The task becomes: partition into at least $n-k$ segments so that the OR of segment ANDs is minimal. For a mask `M` of bits we want to be zero, a segment is fine when its AND has no bit of `M`. Cutting greedily as soon as the running AND hits zero maximizes the number of fine segments, because the AND only loses bits as a segment grows.

## Approach

Build the answer bit by bit from bit 29 down. `zero` holds the bits already forced to zero. For a candidate bit, `test = zero | bit`: scan, AND `test` into a running value, and count the elements sitting in runs that have not yet hit zero. That count equals `n` minus the number of completed greedy segments, i.e. the operations the partition needs. If it is at most `k`, the bit can also be zero; otherwise it must be one.

```text
zero = 0, one = 0
for b = 29 down to 0:
    test = zero | (1 << b)
    val = 0, need = 0
    for num in nums:
        val = (val == 0) ? (test & num) : (val & test & num)
        if val != 0: need += 1
    if need <= k: zero = test
    else: one |= 1 << b
return one
```

Correctness: the greedy cut maximizes the number of segments whose AND avoids `test` (exchange argument: cutting earlier never shortens the suffix), and `need` is exactly the number of merges needed to realize that partition, so `need <= k` is the exact feasibility test for zeroing all bits of `test`. Greedy over bits is then lexicographic minimization: a one at bit `b` outweighs every lower bit, so each bit is zeroed whenever possible given the higher decisions, which yields the smallest OR.

## Complexity

- **Time:** $O(30n)$ - 30 linear scans.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `k = 0`: no merges, so the answer is the OR of `nums`.
- `k = n-1`: one segment, so the answer is the AND of everything.
- All zeros: every test passes, answer 0.
- A single element: answer that element.
- Bits above 29 cannot occur because `nums[i] < 2^30`.
