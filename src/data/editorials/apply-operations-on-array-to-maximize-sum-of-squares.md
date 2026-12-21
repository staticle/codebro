The operation replaces two elements `a, b` with `a AND b` and `a OR b`; afterwards we pick `k` elements and maximize the sum of their squares. `n` is up to `10^5`, so no search over operation sequences or over `k`-subsets is possible. The trap is assuming the operation destroys bits - it does not, it only redistributes them.

## The key observation

For every bit position, the number of array elements containing that bit is invariant. If both `a` and `b` have the bit, `AND` and `OR` both keep it (two ones stay two); if exactly one has it, `AND` clears and `OR` sets (one one stays one); if neither, both stay zero. The operation is a bitwise compare-exchange: afterwards the two values are the per-bit min and max of the pair. Running compare-exchanges as a sorting network therefore pushes each bit into the top rows while preserving every column count.

## Approach

- Count `cnt[b]`, how many numbers have bit `b`, for all 31 bits.
- Repeat `k` times: build `x` by taking one copy of every bit that still has a positive count, decrementing those counts.
- Add `x * x` to the answer modulo `10^9 + 7`.

```text
cnt = [0] * 31
for x in nums:
    for b in 0..30:
        if x has bit b: cnt[b] += 1
ans = 0
repeat k times:
    x = 0
    for b in 0..30:
        if cnt[b] > 0:
            x |= 1 << b
            cnt[b] -= 1
    ans = (ans + x * x) % MOD
return ans
```

Because any bit distribution with the same column counts is reachable, the question is which distribution maximizes the sum of squares of the `k` largest values. Moving a bit of weight `d` from a smaller chosen value `y` to a larger chosen value `x >= y` changes the sum by `(x+d)^2 + (y-d)^2 - x^2 - y^2 = 2d(x - y + d) > 0`, so in the optimum each bit sits in the largest `min(cnt[b], k)` values. The greedy round construction produces exactly that: round `r` collects every bit with `cnt[b] >= r`, and rounds are non-increasing, so the `k` built values are the `k` largest. Taking every available bit in a round is also optimal because `x^2` increases with `x`.

## Complexity

- **Time:** `O(31 * (n + k))` - one counting pass plus `k` rounds of 31 bits.
- **Space:** `O(31)` for the counters.

## Edge cases

- `k = 1`: the answer is the square of the bitwise OR of all numbers.
- `k = n`: every element is selected.
- A single element: the operation cannot change anything.
- Bits above 30 are never needed because `nums[i] <= 10^9 < 2^30`.
