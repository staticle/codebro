Return the first element of `nums`, scanning left to right, whose frequency is unique - no other distinct value appears exactly as many times. With `nums.length` up to `10^5` and values up to `10^5`, the naive trap is recomputing a frequency for each element: that is `O(n^2)`, which is far too slow. There is also a subtler ordering trap: the "first" element is defined by position in `nums`, not by value order or by frequency order, so a hash map keyed by value alone tells you nothing about which element comes first.

## Approach

Two counting passes set it up. The first map, `cnt`, counts occurrences of each value. The second map, `freq`, counts how many values share each frequency - for every `c` in `cnt`, add one to `freq[c]`. After both passes, `freq[f] === 1` is exactly the test for "frequency `f` is unique".

Then scan `nums` in order and return the first element `x` with `freq[cnt[x]] === 1`; if none exists, return `-1`. The scan must be over `nums` itself, not over `cnt`, because the answer is the first element by index.

```text
cnt = empty map value -> count
for x in nums: cnt[x] += 1

freq = empty map count -> number of values with that count
for c in cnt.values(): freq[c] += 1

for x in nums:
    if freq[cnt[x]] == 1: return x

return -1
```

## Complexity

- **Time:** `O(n)` - three linear passes, each doing constant map work.
- **Space:** `O(n)` for the two maps.

## Edge cases

- Single element: its frequency `1` is unique, so it is returned.
- All frequencies equal, e.g. `[10,10,20,20]`: every frequency is shared, so return `-1`.
- A frequency shared by several values still makes each individual count non-unique: `[20,20,10,30,30,30]` has frequencies `2,1,3`, all unique, and `20` comes first.
- Duplicate elements do not affect uniqueness of their own frequency - only other values' frequencies matter.
- Values up to `10^5` fit any integer map; no overflow concerns.