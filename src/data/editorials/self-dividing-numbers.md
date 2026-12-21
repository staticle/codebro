Return every number in `[left, right]` that is divisible by each of its digits, in increasing order. A number containing the digit zero is excluded, because division by zero is undefined and the definition forbids it. The naive trap is testing digits while mutating the number itself: `x % 10` consumes `x`, yet the divisibility checks need the original value; and a zero digit must be rejected before taking the remainder.

## Approach

Write a predicate and filter the range:

- Copy `x` into `y`.
- While `y > 0`: take `d = y % 10`; if `d == 0` or `x % d != 0`, return false; divide `y` by 10.
- If the loop drains `y`, every digit divided `x`, so return true.
- Apply the predicate to each value from `left` to `right` inclusive and collect the successes in order.

```text
check(x):
    y = x
    while y > 0:
        d = y % 10
        if d == 0 or x % d != 0:
            return false
        y = y // 10
    return true

ans = []
for x in left..right:
    if check(x):
        ans.append(x)
return ans
```

Each iteration inspects the last digit of `y` and removes it, so every digit of `x` is tested exactly once and the loop terminates after $\log_{10} x$ steps. The test `x % d == 0` is precisely "divisible by this digit", and `d == 0` rejects numbers containing zero - which also avoids the division by zero that `x % 0` would raise. The range is scanned in increasing order, so the result is sorted without an extra sort.

## Complexity

- **Time:** $O((right - left + 1) \log right)$ - at most four digits per number under $10^4$.
- **Space:** $O(1)$ extra beyond the output list.

## Edge cases

- Single-digit numbers are all self-dividing, since each divides itself.
- Any number with a zero digit is excluded, e.g. `10`, `101`, `10000`.
- `left == right`: either one element or none.
- The upper bound $10^4$ contains zeroes, so it never appears.
- Numbers like `11`, `22` and `128` pass because every digit divides them.
