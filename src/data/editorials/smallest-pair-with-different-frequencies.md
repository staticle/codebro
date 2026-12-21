Return the pair `[x, y]` with `x < y` where `x` is the smallest value in `nums` that can pair with some larger value of different frequency, `y` the smallest such partner; `[-1, -1]` if impossible. With `n <= 100` everything is tiny, so the trap is not performance but bookkeeping: trying to compare frequencies ad hoc during a scan, or forgetting that `x` must minimize first and `y` only breaks ties.

## The key observation

One frequency map answers everything. Let `x` be the minimum distinct value in the array. Because `x` is the global minimum, every other distinct value is automatically greater than `x`, so the `x < y` condition needs no explicit check. Among those values, pick the smallest `y` whose frequency differs from `x`'s - `x` itself is excluded for free, since a value always shares its own frequency.

## Approach

Count frequencies into a map while tracking the minimum value `x`. Then scan the map's keys and keep the smallest `y` with `cnt[y] != cnt[x]`. If no such `y` exists, return `[-1, -1]`; otherwise return `[x, y]`.

```text
cnt = empty map; x = +infinity
for v in nums:
    cnt[v] += 1
    x = min(x, v)

minY = +infinity
for y in cnt.keys():
    if y < minY and cnt[y] != cnt[x]:
        minY = y

return minY == +infinity ? [-1, -1] : [x, minY]
```

## Complexity

- **Time:** `O(n)` - one counting pass and one pass over at most `n` distinct keys.
- **Space:** `O(n)` for the map.

## Edge cases

- Single element or all values sharing one frequency, e.g. `[1,5]` or `[7]`: no valid partner, return `[-1, -1]`.
- `[1,1,2,2,3,4]`: `x = 1` (frequency 2); `3` has frequency `1`, the smallest value with a different frequency, giving `[1,3]`.
- The minimum value may itself have a unique frequency - it still needs a partner, so uniqueness of `x` alone never suffices.
- Values are at most `100`, so a sentinel above that (like `MAX_SAFE_INTEGER`) safely marks "no partner found".