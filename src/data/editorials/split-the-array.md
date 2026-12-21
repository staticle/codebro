You are given an array of even length and must decide whether it can be split into two halves of equal size, each containing only distinct elements. With `n` up to 100, enumerating the possible splits is exponential, and the trap is to start constructing one: the question only asks whether the split exists. The decisive quantity is how often a single value repeats, because each half has capacity one per value.

## The key observation

Every value appears at most once in `nums1` and at most once in `nums2`, so a value with frequency `f` needs `f` distinct slots across the two halves, i.e. `f <= 2`. If any value occurs three or more times the answer is immediately `false`. Conversely, if every frequency is at most two, a split always exists: give one copy of each duplicated value to each half, and the remaining values all occur once - their number is even because `n` is even - so they can be distributed evenly. The problem collapses to checking the maximum frequency.

## Approach

- Count occurrences of every value, with a `Counter` or a fixed array (values are small).
- Return `true` iff no count exceeds `2`. The C++ reference short-circuits as soon as a counter hits `3`; the Python reference returns `max(Counter(nums).values()) < 3`.
- Never build the two halves - sufficiency is proved, not searched.

```text
cnt = [0] * (max value + 1)
for x in nums:
    cnt[x] += 1
    if cnt[x] >= 3:
        return false
return true
```

If some value occurs three times, by pigeonhole one half receives at least two copies, violating distinctness, so `false` is forced. If all frequencies are at most two, the construction above fills both halves with distinct elements at equal sizes, so `true` is attainable. The algorithm returns exactly this condition, hence exactly the right answer.

## Complexity

- **Time:** `O(n)` - one pass to count.
- **Space:** `O(1)` with a fixed array over the bounded value range (`O(n)` with a hash map).

## Edge cases

- `[1,1,1,1]`: frequency four, answer `false`.
- `[1,2]`: two distinct singletons, answer `true`.
- All elements distinct: always `true`.
- Exactly one value duplicated and everything else distinct: `true`, one copy per half.
- `[1,1,2,3]`: `true` - for example `[1,2]` and `[1,3]`.
- A value occurring exactly twice with `n = 2`: `true`, one copy per half.
