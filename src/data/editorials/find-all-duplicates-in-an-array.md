Given an array of length `n` whose values lie in `[1, n]` and each appears once or twice, return the values that appear twice. The constraints demand `O(n)` time and `O(1)` auxiliary space, which rules out the two obvious approaches: a hash set (`O(n)` space) and sorting (`O(n log n)` time). The range bound `1..n` is the lever - it means the array itself can serve as the hash table, with value `v` belonging at index `v - 1`.

## Approach

This is cyclic sort. For each index `i`, look at `v = nums[i]` and its home index `v - 1`:

- If `nums[v - 1]` already equals `v`, stop - the value is either home or a duplicate of the value that is home.
- Otherwise swap `nums[i]` with `nums[v - 1]`, putting one copy of `v` at its home, and repeat with the new value now sitting at `i`.

After all indices are processed, scan once more: index `i` is correct when it holds `i + 1`. Any other value must be the second copy of a duplicated number, so collect it.

```text
for i from 0 to n-1:
    while nums[i] != nums[nums[i] - 1]:
        swap(nums[i], nums[nums[i] - 1])

answer = []
for i from 0 to n-1:
    if nums[i] != i + 1:
        answer.append(nums[i])
return answer
```

Invariant: every successful swap places one more value at its home index and never displaces a different correct value (the displaced entry moves to `i`), so the number of correctly placed entries strictly increases. That bounds the total swaps by `n`, which is why the nested `while` is still linear overall. When the loop stops at `i`, the value there equals the value already at its home - with each value occurring at most twice, that means `i` holds a duplicate copy.

For the final scan: if `v` appears twice, one copy ends at index `v - 1` (so it is not reported there) and the other copy is stuck at some index `i != v - 1`, where `nums[i] = v != i + 1` and it is reported exactly once. Values that appear once are always at home and never reported. Hence the output is exactly the duplicated values, without repetitions.

## Complexity

- **Time:** `O(n)` - at most `n` swaps total, plus one check per index, plus the final scan.
- **Space:** `O(1)` auxiliary, excluding the returned array; the input is rearranged in place.

## Edge cases

- `[1]`: already home, returns `[]`.
- `[1,1,2]`: index `1` ends with `1`, returns `[1]`.
- All values duplicated (`[1,1,2,2]`): returns `[1,2]` once each.
- A value already home: the `while` condition is false immediately, so no useless swaps.
- The two copies may start in either order; the loop is order-independent.
