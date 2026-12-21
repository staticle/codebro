Given `low` and `high` as decimal strings with `low <= high`, count how many strobogrammatic numbers lie in the integer range `[low, high]`. Each bound can have up to 15 digits. The naive trap is to iterate over the range and test every number - the range can contain up to `10^15` values, while strobogrammatic numbers are extremely sparse. The right move is to generate the valid numbers and filter them.

## Approach

The length of any number in the range is between `len(low)` and `len(high)`. For each such length `n`, generate all strobogrammatic numbers of exactly `n` digits, using the same inside-out construction as Strobogrammatic Number II: wrap an inner block with `11`, `88`, `69`, `96`, and allow `00` only when the block is not the outermost one (the `u != n` guard). Convert each generated string to an integer and count it if it lies within `[int(low), int(high)]`.

```text
generate(n):
    dfs(u):
        if u == 0: return [""]
        if u == 1: return ["0", "1", "8"]
        ans = []
        for v in dfs(u - 2):
            for (l, r) in [("1","1"), ("8","8"), ("6","9"), ("9","6")]:
                ans.append(l + v + r)
            if u != n:
                ans.append("0" + v + "0")
        return ans
    return dfs(n)

lo = int(low)
hi = int(high)
count = 0
for n in range(len(low), len(high) + 1):
    for s in generate(n):
        v = int(s)
        if lo <= v and v <= hi:
            count += 1
return count
```

The generator produces exactly the strobogrammatic numbers of length `n` without a leading zero, by the outer-pair decomposition: each number is an outer pair plus an inner strobogrammatic block, and the guard forbids zero at the most significant position only. Every number in `[low, high]` has a length in the loop's range, so it is generated exactly once for its length, and the numeric comparison keeps exactly those in the interval. Different lengths cannot produce the same integer, so nothing is double-counted. The comparison must be numeric, not lexicographic: with different lengths, string order disagrees with integer order (for example `"100" < "99"` lexicographically but `100 > 99`).

## Complexity

The total number of generated strings is `K = sum over n in [len(low), len(high)] of K(n)`, where `K(n)` grows like `5^(n/2)`. Each string is built with `O(n)` concatenation work and parsed once, so the time is `O(K * 15)` in the worst case, and the space is `O(K * 15)` for the generated lists plus `O(n)` recursion. For 15 digits, `K` is well under a million.

## Edge cases

- `low = high = "0"`: the range contains only `0`, which is generated as a one-digit number, so the answer is `1`.
- `low` and `high` of the same length: one generation pass, filtered numerically.
- Different lengths: short numbers are still compared against the longer bound numerically.
- `low = "50"`, `high = "100"`: `69`, `88` and `96` qualify, giving `3`.
- Numbers just below `low` or just above `high` are generated but filtered out.
- Leading zeros are never generated, matching the problem's own convention for its bounds.
