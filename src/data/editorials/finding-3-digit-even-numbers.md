`digits` is an array of digits, possibly with duplicates. Build every unique integer that is a concatenation of three elements in any order, has no leading zero and is even, and return them sorted.

The naive approach tries all ordered triples of positions - $100^3 = 10^6$ of them - deduplicates and sorts. It works, but it is wasteful and easy to get wrong with duplicates. The reference inverts the problem: there are only 450 even three-digit numbers, so test each one against the available digits.

## The key observation

A number `x` can be assembled from `digits` exactly when, for every digit `d`, `x` uses `d` no more times than `digits` contains it. Order does not matter because the three digits may be arranged arbitrarily; leading zero and evenness are properties of `x` itself. So the task reduces to filtering `100, 102, ..., 998` by a multiset containment check.

## Approach

1. Count occurrences of each digit into `cnt[0..9]`.
2. For each even `x` from `100` to `998`, count its digits into `cnt1`.
3. Keep `x` if `cnt1[d] <= cnt[d]` for all `d`.

Because the loop runs in increasing order and each `x` is tested once, the result is already sorted and duplicate-free - no set or sort needed.

```text
cnt = [0] * 10
for x in digits: cnt[x] += 1
ans = []
for x in 100, 102, ..., 998:
    cnt1 = [0] * 10
    y = x
    while y > 0:
        cnt1[y % 10] += 1
        y //= 10
    if for all d in 0..9: cnt1[d] <= cnt[d]:
        ans.append(x)
return ans
```

The filter is exact: if the counts fit, choose one occurrence of each needed digit and place them in the positions of `x`, which is legal since any order is allowed; if they do not fit, no arrangement of the available digits can spell `x`. Enumerating only three-digit even numbers guarantees no leading zero (the hundreds digit is nonzero) and an even last digit, so every kept number satisfies all three requirements, and every valid number is considered.

## Complexity

- **Time:** $O(n + 900 \cdot 3)$ - the digit count dominates for large inputs, the candidate scan is constant work.
- **Space:** $O(1)$ extra besides the output (two arrays of ten counters).

## Edge cases

- No even digit available: returns `[]`.
- `[2, 2, 2]`: returns `[222]`, duplicates in the input are distinct usable occurrences.
- `[2, 2, 8, 8, 2]`: `288` appears once even though it can be built several ways.
- Digits like `[0, 0, 0]`: nothing is formable - `000` is not a three-digit number.
- Zero only as a trailing or middle digit: `[1, 2, 0]` produces `102`, `120`, `210`.
- Extra digits are simply ignored by the containment check.
