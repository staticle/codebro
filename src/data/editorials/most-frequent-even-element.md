Return the most frequent even element of `nums`, breaking ties by the smallest value, or `-1` if there is no even element. With `n <= 2000` and values up to `10^5`, this is a counting exercise; the only real trap is the tie-breaking, which is easy to get backwards.

## Approach

Count only the even values, then scan the counts while tracking the best value and its frequency:

- `ans = -1`, `mx = 0`.
- For each `(value, count)` pair, replace the answer when `count > mx`, or when `count == mx` and `value < ans`.
- Return `ans`.

The first even value always wins its comparison (`count >= 1 > 0 = mx`), so `ans` is a real value from then on and the `-1` default survives only when there are no even values.

```text
cnt = Counter(x for x in nums if x % 2 == 0)
ans = -1
mx = 0
for x, v in cnt:
    if v > mx or (v == mx and x < ans):
        ans = x
        mx = v
return ans
```

The counter holds exactly the even values and their frequencies, so the answer is among its keys. The scan keeps the pair with maximal frequency: a strictly larger count always replaces, and an equal count replaces only when the value is smaller. By induction over the scanned pairs, `(ans, mx)` is the best (smallest value among the most frequent) in the prefix, which gives the required value at the end. Odd values never enter the counter, and ties are impossible to mishandle because the comparison is explicit.

## Complexity

- **Time:** `O(n)` - one filter pass and one pass over the distinct values.
- **Space:** `O(d)` for `d` distinct even values, at most `n`.

## Edge cases

- No even elements: the counter is empty, `ans` stays `-1`.
- A single even element: it is returned regardless of count.
- Two values with equal counts: the smaller value wins - e.g. `[2, 2, 4, 4]` returns `2`.
- `0` is even (`0 % 2 == 0`) and is a valid answer, and being the smallest possible value it wins any tie.
- All elements identical and even: that value is returned.

