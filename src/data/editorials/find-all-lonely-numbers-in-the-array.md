Each element `x` of `nums` is lonely only when it occurs exactly once and neither `x - 1` nor `x + 1` occurs anywhere in the array. With up to `10^5` elements, the naive trap is checking every occurrence against the rest of the array, which is quadratic. The array's order is irrelevant - only membership and multiplicity matter - so a single counting pass answers everything afterwards.

## Approach

Build a frequency map from value to count. Then walk the distinct values and keep `x` when its count is one and there is no entry for `x - 1` or `x + 1`. The reference solutions do exactly this: the Python version uses `Counter` with a list comprehension, and the TypeScript version uses a `Map` with `has(x - 1)` and `has(x + 1)`. A missing key is the same as a count of zero, so `cnt[x - 1] == 0` and `!cnt.has(x - 1)` express the same test. The answer may come back in any order because the problem asks for a set of values, not a sequence.

```text
cnt = frequency map of nums
ans = []
for x, v in cnt:
    if v == 1 and cnt[x - 1] == 0 and cnt[x + 1] == 0:
        ans.append(x)
return ans
```

The invariant is that after the counting pass `cnt[y]` equals the number of occurrences of `y` in the input. A value is emitted precisely when the definition holds: its own count is one and both neighbours have count zero, meaning they do not appear at all. Conversely every lonely value passes both tests, so nothing is missed, and since order is unconstrained, iterating the map in any order is fine.

## Complexity

- **Time:** `O(n)` expected - one pass to build the map and one pass over at most `n` distinct keys, each map operation `O(1)` expected.
- **Space:** `O(n)` for the frequency map, plus the output.

## Edge cases

- A single element `[5]`: `4` and `6` are absent, so `[5]` is returned.
- Adjacent values `[1, 2]`: each occurs once but blocks the other, so the answer is empty.
- Duplicates `[3, 3]`: the count is two, so `3` is not lonely.
- Boundary values `0` and `10^6`: looking up `-1` or `10^6 + 1` is harmless - the map simply has no such key.
- A run of consecutive values contributes no lonely numbers from its interior; only isolated values with both neighbours missing survive.
