Three integers, each between 1 and 127, are written in binary and concatenated in some order; the resulting bit string is read as a number and must be as large as possible. Since there are exactly three elements there are only `3! = 6` orders, and each binary representation is at most 7 bits, so the concatenation is at most 21 bits - no overflow anywhere. The naive trap is a greedy rule such as "largest first" or "longest first": for `1` and `2`, `"1" + "10" = 110 = 6` beats `"10" + "1" = 101 = 5` even though `2 > 1`, and for `[1,2,3]` the best order is `3,1,2` (`"11" + "1" + "10" = 11110 = 30`), not sorted order.

## Approach

Enumerate all permutations of `nums`. For each order, concatenate `bin(v)[2:]` for every value (binary representations never have leading zeros), parse the result as a binary integer, and keep the maximum. The Python reference does this literally with `permutations` and `int(..., 2)`; the C++ and Rust versions build the bits from the back with shifts, which is the same computation.

```text
best = 0
for p in permutations(nums):
    s = ""
    for v in p:
        s += binary(v)          # no leading zeros
    best = max(best, parse_binary(s))
return best
```

Every ordering of the three values is considered exactly once, and for a fixed ordering the concatenation contains each representation exactly once with no leading zeros, so parsing it returns precisely the number described in the statement. The maximum over all orderings is therefore the maximum possible number.

## Complexity

- **Time:** `O(1)` - six permutations, at most 21 bits each.
- **Space:** `O(1)` - a handful of integers.

## Edge cases

- `[1,1,1]`: `"111" = 7`.
- Repeated values: permutations repeat, but the maximum is unchanged.
- Values with a single bit (`1, 2, 4, ...`): order still matters.
- `[2,8,16]`: the best order is `2,8,16` → `"10" + "1000" + "10000" = 1296`.
- `[127,127,127]`: 21 ones, the largest concatenation possible.
