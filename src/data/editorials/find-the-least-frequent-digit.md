We need the digit that occurs least frequently in the decimal representation of a positive integer `n` up to $2^{31} - 1$, breaking ties toward the smallest digit. The representation has at most ten digits, so any digit-touching method is fine. Two traps define the problem: a digit that never occurs must not be a candidate (frequency zero would trivially win any minimum), and the tie-break is by value, not by discovery order - scanning counts in an arbitrary order and keeping the first minimum can return a larger digit when frequencies tie.

## Approach

Extract the digits with repeated `divmod` by 10, accumulating counts into a fixed ten-slot array. Then scan slots `0` through `9` in ascending order, tracking the smallest positive frequency seen so far. Because digits are visited in increasing order and the answer is replaced only on a strict improvement (`cnt[x] < best`), the first - hence smallest - digit achieving the minimum frequency wins ties automatically. The `0 < cnt[x]` guard excludes digits that do not appear in `n`.

```text
cnt = [0] * 10
while n > 0:
    n, x = divmod(n, 10)
    cnt[x] += 1

ans = 0
best = infinity
for x in 0..9:
    if 0 < cnt[x] and cnt[x] < best:
        best = cnt[x]
        ans = x
return ans
```

Correctness rests on a simple invariant: after examining slot `x`, the pair `(ans, best)` is the smallest digit with the smallest positive frequency among the digits `0..x` that actually occur. Strict `<` never displaces an earlier digit of equal frequency, so the smallest-digit tie-break is preserved, and the guard keeps `best` a frequency of a present digit. Since $n \ge 1$, at least one digit occurs, at least one slot passes the guard, and `ans` is assigned at least once - the returned digit always has a positive frequency.

## Complexity

- **Time:** `O(log n)` - at most ten division steps plus a fixed scan of ten slots.
- **Space:** `O(1)` - a fixed-size count array.

## Edge cases

- Single-digit `n`: that digit is the only occurrence and is returned.
- All digits identical (e.g. `111`): the repeated digit wins; smaller digits are absent and skipped.
- Ties across present digits: `723344511` has `2`, `5` and `7` all at frequency `1`; the answer is `2`, the smallest.
- Absent digits must be excluded: a zero count would otherwise minimize every comparison.
- `n = 2147483647` is ten digits wide, so the loop is tiny and no arithmetic overflow concerns arise.
