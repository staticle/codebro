Given up to 3000 closed integer intervals, choose the smallest set of integers that contains at least two points from every interval. Coordinates reach `10^8`, so anything that indexes by coordinate is out; the naive alternative - handling each interval independently, or greedily taking its first two points - also fails, because points spent early may miss later intervals. The decisive structure is to process intervals by increasing right endpoint and always place points as far right as possible.

## Approach

1. Sort intervals by end ascending; for equal ends, sort by start descending, so the narrowest interval comes first.
2. Keep `s` and `e`, the two largest chosen points (`s < e`), initialized to -1.
3. For each `[a, b]` (ends are nondecreasing, so `b` is at least every previously placed point):
   - If `a <= s`, both `s` and `e` lie inside `[a, b]`: skip.
   - If `a > e`, the interval contains neither: add `b - 1` and `b`.
   - Otherwise `a` lies between `s` and `e`, so only `e` is covered: add `b`.

```text
sort intervals by (end asc, start desc)
s = e = -1
ans = 0
for [a, b] in intervals:
    if a <= s:
        continue
    if a > e:
        ans += 2
        s, e = b - 1, b
    else:
        ans += 1
        s, e = e, b
return ans
```

The invariant is that after each interval every processed interval contains at least two chosen points, and `s, e` are the two largest chosen points. When `a > e`, both `b - 1` and `b` lie in `[a, b]` because `a < b`; when `s < a <= e`, `e` is already inside and `b` is added. Exchange argument: fix the current prefix and the earliest-ending interval not yet satisfied. Any solution must place two points in it, at most at positions `p < q <= b`. Replacing them with `b - 1, b` never hurts a later interval: later intervals end at least at `b`, so any later interval containing `p` also contains `b - 1` and `b`. The same holds in the one-point case, where `b` dominates every alternative. So the greedy choice is safe, and induction over the sorted intervals gives optimality.

## Complexity

- **Time:** `O(n log n)` for the sort, `O(n)` for the sweep.
- **Space:** `O(1)` extra beyond the sorted input.

## Edge cases

- A single interval: two points, answer 2.
- Duplicate intervals: the second is already covered and skipped.
- Nested intervals: the outer one is processed later and is usually satisfied already.
- Disjoint intervals: each contributes 2.
- `[[1,2],[2,3]]`: answer 3, sharing point 2.
- Equal right ends: sorting starts descending makes the narrow interval claim its points first, so wider intervals are covered.
