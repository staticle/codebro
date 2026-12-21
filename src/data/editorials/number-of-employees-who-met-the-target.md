`hours[i]` is how long employee `i` worked and `target` is the company minimum, so the answer is simply the number of entries with `hours[i] >= target`. With $n \le 50$ every reasonable method fits; the only real traps are an off-by-one comparison (using `>` instead of `>=`) and sorting or filtering when a single pass suffices. Because the predicate is per element, order is irrelevant, so no sorting or hashing is needed either.

## Approach

Scan the array once and count the entries that satisfy the predicate. The reference solutions are deliberately minimal: Python sums the booleans (`sum(x >= target for x in hours)`, relying on `True == 1`), Java increments a counter inside an enhanced `for`, and C++ passes a lambda to `count_if`. All three are the same algorithm.

```text
ans = 0
for x in hours:
    if x >= target:
        ans += 1
return ans
```

The invariant after examining the first `i` entries is that `ans` equals the number of employees among them who met the target. Each iteration either leaves it alone or adds exactly one, and after the last entry it is the total. No element is examined twice, so the pass is exhaustive and each employee contributes at most one to the count. The boolean-sum formulation is exact because Python's `True` is 1 and `False` is 0; `count_if` returns the number of iterators satisfying the lambda; the Java loop makes the increment explicit. Sorting would only add work, since the count does not depend on order.

## Complexity

- **Time:** `O(n)` - one comparison per employee.
- **Space:** `O(1)` - a single counter.

## Edge cases

- `target = 0` - every employee meets it, since hours are non-negative; returns `n`.
- Nobody meets it - returns 0, even when `target` exceeds every hour value.
- Everybody meets it - returns `n`.
- `hours[i] == target` - counts, because the requirement is "at least".
- One employee - returns 1 or 0.
- Duplicate hour values - counted independently, one per employee.
