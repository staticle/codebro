A **lucky integer** is a value that occurs in `arr` exactly as many times as its own value: `x` is lucky when `count(x) == x`. We need the largest lucky integer, or `-1` when none exists. The constraint that shapes the solution is `1 <= arr[i] <= 500`: every candidate is a small positive integer, so a fixed frequency table of 501 slots is enough. The naive trap is to sort the array and scan runs, then forget that a run of length `L` is lucky only when its value equals `L` - a value appearing twice is lucky only if that value is 2. Recounting the frequency of each distinct value separately is another trap, turning a linear scan into `O(n^2)`.

## Approach

Count how many times each value occurs, then examine candidate values from largest to smallest and return the first one whose count equals the value itself:

- Allocate `cnt[0..500]` and increment `cnt[x]` for every element.
- For `x` from 500 down to 1, if `cnt[x] == x`, return `x`.
- If the loop finishes, return `-1`.

The reference C++ solution does exactly this. The Python reference expresses the same idea with a `Counter` and `max((x for x, v in cnt.items() if x == v), default=-1)`, which also takes the maximum over all lucky values; the descending scan is the same selection without building the generator.

```text
cnt = array of 501 zeros
for x in arr:
    cnt[x] += 1
for x from 500 down to 1:
    if cnt[x] == x:
        return x
return -1
```

The frequency table is exact because each element increments exactly its own bucket. The descending scan inspects values in strictly decreasing order, so the first `x` with `cnt[x] == x` is the largest lucky integer - any larger value was already checked and rejected. If no value passes the test, no lucky integer exists and `-1` is correct. The upper bound 500 is safe: a frequency can never exceed `arr.length <= 500`, so no value above 500 could ever equal its frequency.

## Complexity

- **Time:** `O(n + V)` - one pass to count, one pass over the `V = 500` candidate values.
- **Space:** `O(V)` - the fixed frequency table; `V` is a constant under the constraints, so this is effectively `O(1)`.

## Edge cases

- No lucky integer: every bucket fails `cnt[x] == x`, returns `-1` (example 3).
- Several lucky integers: the descending scan returns the largest (example 2).
- `[1]`: one occurrence of 1, returns 1.
- A value repeated more than its own value, e.g. three 2s: `cnt[2] = 3 != 2`, not lucky.
- A value larger than the array length can never be lucky, since its frequency is at most the length.
- Repeated non-lucky values do not disturb other buckets; each value is independent.
