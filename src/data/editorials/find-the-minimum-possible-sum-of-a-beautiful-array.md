We need `n` distinct positive integers, no two distinct indices summing to `target`, with the smallest possible total sum, reported modulo `10^9 + 7`. With `n` up to `10^9` the array cannot be built element by element - the trap is an `O(n)` greedy that picks the smallest usable number each time - but the structure collapses into two arithmetic ranges.

## The key observation

The forbidden pairs are `(x, target - x)`: from each such pair we may use at most one value. Choosing the smaller member is always at least as good, so the optimal set starts with the `m = target // 2` smallest numbers `1..m`, which are pairwise safe (`x + y <= 2m <= target`; the only equality case is `x = y = m`, a single element, so it never forms a forbidden pair). If `n <= m`, the answer is just `sum(1..n)`. Otherwise, after taking the whole small half, the next smallest safe numbers are `target, target + 1, target + 2, ...`: their complements are `0, -1, ...`, not positive, and each is larger than every excluded number. We need `n - m` of them.

## Approach

- `m = target // 2`.
- If `n <= m`: return `(1 + n) * n / 2 mod MOD`.
- Else: return `m(m+1)/2 + sum(target .. target + (n-m) - 1) mod MOD`, where the second range has `n - m` terms and sum `(2*target + (n - m) - 1) * (n - m) / 2`.

The reference uses 64-bit integers (BigInt in TypeScript, `long long` in C++); the exact sum can be near `10^18`, so each product must be reduced carefully.

```text
MOD = 10^9 + 7
m = target // 2
if n <= m:
    return ((1 + n) * n / 2) % MOD
a = ((1 + m) * m / 2) % MOD
b = ((target + target + n - m - 1) * (n - m) / 2) % MOD
return (a + b) % MOD
```

For optimality, take any beautiful set. If it contains `y` with `m < y < target`, its complement `target - y` is not in the set, and replacing `y` by `target - y` stays beautiful - the only value that could conflict with the new element is `y` itself, which was removed - and lowers the sum. Repeating leaves a set whose elements are either at most `m` or at least `target`. At most `m` elements can be at most `m`, so with `n > m` the rest are at least `target` and the sum is at least the sum of the `n - m` smallest such numbers. The constructed set attains that bound, so it is optimal. The `n <= m` case is the same argument with the plain smallest `n` numbers.

## Complexity

- **Time:** `O(1)` - a constant number of arithmetic operations.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: always `1`, including `target = 1` where `m = 0` and the second range starts at `1`.
- `target = 1`: `m = 0`, so the answer is `1 + 2 + ... + n`.
- `target = 2`: `m = 1`, the set is `{1, 2, 3, ...}`; `1 + 1` is not an issue because values are distinct.
- Even `target`: `target/2` is its own complement and may be used exactly once.
- `n <= m`: no element ever reaches `target`, so no pair can sum to it.
