You have `total` money, a pen costs `cost1` and a pencil costs `cost2`; you may buy any non-negative quantity of each, spending part or all of the money. Count the distinct pairs `(pens, pencils)`. The naive traps are counting by amount spent (different pairs can cost the same), double counting pairs, and - the one that actually bites - storing the answer in a 32-bit integer: with `total = 10^6` and both costs equal to 1 the count is about $5 \cdot 10^{11}$, far beyond `2^31 - 1`, so the accumulator must be 64-bit even though the problem statement labels the return as a plain integer.

## Approach

Enumerate the number of pens `x` from `0` to `total // cost1`. After spending `x * cost1`, the remaining money is `total - x * cost1`, and the number of pencils can be anything from `0` to `remaining // cost2`, giving `remaining // cost2 + 1` choices. Sum those counts.

```text
ans = 0
for x in 0..total // cost1:
    remaining = total - x * cost1
    ans += remaining // cost2 + 1
return ans
```

Every pair has exactly one pen count `x`, so the groups for different `x` are disjoint - no double counting. Within a group, a pair is valid exactly when `pencils * cost2 <= remaining`, and the valid pencil counts are precisely the integers `0..floor(remaining / cost2)` - a contiguous range, so the count is the range's length. Summing over every affordable `x` therefore counts every valid pair exactly once, and pairs with unaffordable `x` do not exist. Unspent money needs no handling: the inequality is `<= total`, not `= total`, and the floor division already accounts for leftovers. Iterating over the more expensive item's count is a harmless optimization - at most `10^6` iterations either way.

## Complexity

- **Time:** `O(total / cost1)` iterations, bounded by `O(total) = O(10^6)` - constant work each.
- **Space:** `O(1)`.

## Edge cases

- Both costs exceed `total`: the loop runs once with `x = 0` and `remaining // cost2 + 1 = 1` - buy nothing.
- `cost1 > total`: only zero pens are possible.
- `total` exactly divisible: the boundary pencil count is included.
- `cost1 = cost2 = 1`: about $5 \cdot 10^{11}$ ways, which must not be truncated to 32 bits.
- Large `cost2`: the pencil factor collapses to `1`.
