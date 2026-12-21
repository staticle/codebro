We scan `nums` left to right and, for every prefix, ask whether removing exactly one element makes all remaining values occur equally often. The answer is the longest such prefix. Rechecking each prefix from scratch costs $O(n^2)$, too slow for $n \le 10^5$; the useful constraint is that the frequency profile after one removal is almost uniform, and almost-uniform profiles have only a few shapes.

## Approach

Keep `cnt[v]`, the occurrences of value `v`; `ccnt[f]`, how many distinct values occur exactly `f` times; and `mx`, the largest frequency. When the prefix has length `i`:

- If `mx == 1`, every value is a singleton, so deleting any element leaves a uniform profile (possibly empty).
- If exactly one value sits at `mx` and all others at `mx - 1`, delete one occurrence of that unique maximum. The tests are `ccnt[mx] == 1` and `ccnt[mx] * mx + ccnt[mx - 1] * (mx - 1) == i`; the sum equals `i` only when no other frequency exists.
- If exactly one value sits at frequency `1` and all others at `mx`, delete the singleton. The tests are `ccnt[1] == 1` and `ccnt[mx] * mx + 1 == i`.

These are exhaustive: after the removal every remaining value has some frequency `t`. If the removed value survives, it was the unique maximum `t + 1` and everyone else is at `t = mx - 1`. If it disappears, it was the unique singleton and everyone else is at `mx` (the `mx == 1` case covers the empty result).

```text
cnt = {}       # value -> occurrences
ccnt = {}      # occurrences -> how many values have them
ans = mx = 0
for i, v in enumerate(nums, 1):
    if cnt[v] > 0:
        ccnt[cnt[v]] -= 1
    cnt[v] += 1
    mx = max(mx, cnt[v])
    ccnt[cnt[v]] += 1
    if mx == 1:
        ans = i
    else if ccnt[mx] == 1 and ccnt[mx] * mx + ccnt[mx - 1] * (mx - 1) == i:
        ans = i
    else if ccnt[1] == 1 and ccnt[mx] * mx + 1 == i:
        ans = i
return ans
```

`ccnt` is maintained exactly: removing the old frequency before incrementing `cnt[v]` and adding the new one keeps `ccnt[f]` equal to the number of values occurring `f` times. For a prefix, the two profile tests are precisely the conditions under which one deletion leaves a uniform profile, as the case split shows, and the length equations reject any profile containing a third frequency. Whether a prefix works depends only on its profile, so accepting every prefix that passes and keeping the last one yields the longest valid prefix. Every prefix is examined once, so none is missed.

## Complexity

- **Time:** `O(n)` - one update and a constant number of checks per element.
- **Space:** `O(d)` for the two maps, where `d` is the number of distinct values.

## Edge cases

- All values equal: the whole array works, answer `n`.
- All values distinct: `mx == 1` at every step, answer `n`.
- One frequent value plus one singleton: handled by the third case.
- One maximum and the rest at `mx - 1`: handled by the second case.
- A profile like `{3, 1, 1}`: deleting from the `3` leaves `{2, 1, 1}`, so no case accepts.
- Minimum length `2`: at least one of the two elements can always be removed.
