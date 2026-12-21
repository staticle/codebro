The array contains only 0, 1, and 2, and a valid pair is any `(i, j)` with `nums[i] == 1` and `nums[j] == 2`; you want the smallest `abs(i - j)`. Even though $n \le 100$ makes an $O(n^2)$ scan legal here, the reference solution is a single pass: for each element, the best partner must be the most recent opposite value, so tracking the last seen 1 and last seen 2 is enough.

## The key observation

For a fixed index $i$ holding value 1, the closest index $j$ with value 2 in either direction is whichever 2 is nearest - and among all 2s, only the last one before $i$ and the first one after $i$ can be nearest. A single pass that remembers `last[1]` and `last[2]` sees exactly those candidates: when the current element is $x$, the best opposite-value partner seen so far is at `last[3 - x]`, and since indices increase, `i - last[3 - x]` is already the absolute difference.

## Approach

- Initialize `ans` to `n + 1` (a sentinel larger than any real difference) and `last` as three slots of negative infinity.
- Scan left to right; for each nonzero $x$:
  - Update `ans = min(ans, i - last[3 - x])` - pair the current value with the most recent opposite value.
  - Record `last[x] = i`.
- If `ans` is still the sentinel, no 1-2 pair exists and the answer is -1; otherwise return `ans`.

```text
ans = n + 1
last = [-inf, -inf, -inf]
for i, x in nums:
    if x != 0:
        ans = min(ans, i - last[3 - x])
        last[x] = i
return -1 if ans > n else ans
```

Every valid pair `(i, j)` with values 1 and 2 is examined in one direction: when the later index is scanned, its value is $x$ and the earlier index holds `3 - x`, so the pair's distance is compared against `ans` at that moment - no pair is skipped. Pairs are never compared in the wrong direction because `i > last[3 - x]` always, making the subtraction the absolute difference. The sentinel guard converts "never compared" into -1.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - three slots regardless of $n$.

## Edge cases

- No 2s at all, e.g. `[1,0,1,0]`: `ans` stays above `n`, return -1.
- No 1s: symmetric, -1.
- Adjacent pair `[1,2]`: difference 1 on the second scan.
- Pair in the "wrong" order `[2,...,1]`: handled because each scan checks `last[3 - x]` for both values.
- A value appearing once: `last` for the other value stays at negative infinity until a real opposite is seen; the sentinel `ans` prevents any bogus comparison from mattering.
- `n = 1`: no pair possible, -1.
