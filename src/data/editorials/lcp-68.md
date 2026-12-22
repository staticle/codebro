`flowers` is a row of flower varieties and a bouquet is any contiguous range of it. The range is beautiful when no variety occurs in it more than `cnt` times. Count beautiful ranges modulo $10^9+7$. With up to $10^5$ flowers there are $O(n^2)$ ranges, so testing each one (or recounting per range) is far too slow; a single pass with a window of counts is enough.

## Approach

Keep a window `[left, right]` and a map from variety to how many times it occurs in the window. Extend `right` by one flower at a time. Only the variety just added can now exceed `cnt`, so shrink from the left until that variety's count is back to `cnt` or less; every other count only decreases and stays valid. Once the window is valid, every range ending at `right` and starting at any `l` in `[left, right]` is also beautiful (dropping elements cannot create a violation), while every range starting before `left` still contains the offending variety too many times. So exactly `right - left + 1` beautiful ranges end at `right`.

```text
mod = 10^9 + 7
count = {}
ans = 0
left = 0
for right, x in flowers:
    count[x] += 1
    while count[x] > cnt:
        count[flowers[left]] -= 1
        left += 1
    ans = (ans + right - left + 1) mod
return ans
```

The invariant is: after shrinking, `[left, right]` is beautiful and `left` is the smallest index with that property. Adding `x` can only break `x`'s limit, and the `while` loop stops at the first moment `x` fits, so no smaller `left` works. Ranges are counted by their right endpoint, so each one is counted once; summing `right - left + 1` over all endpoints is exactly the total.

## Complexity

- **Time:** $O(n)$ - each index is added once and removed at most once, and map operations are $O(1)$ on average.
- **Space:** $O(u)$ for the counts, where $u$ is the number of distinct varieties.

## Edge cases

- `cnt` at least the array length: the whole array is beautiful, answer $\frac{n(n+1)}{2}$ modulo.
- A single flower: one range.
- All flowers equal with `cnt = 1`: the window never exceeds length one, answer $n$.
- Long runs of one variety: the left pointer jumps many positions at once.
- The answer can exceed the modulus, so every addition is reduced.
