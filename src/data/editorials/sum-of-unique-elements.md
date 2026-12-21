An element is unique when it occurs exactly once, and we must sum all such elements. With `nums.length <= 100` and `1 <= nums[i] <= 100`, the value range is tiny, so the intended solution is a frequency count. The naive trap is deciding while scanning: an element looks unique the first time it is seen, and `[1,2,3,2]` shows why that fails - `2` would be added when first met and must be retracted when it repeats. `sum(set(nums))` is wrong for the same reason: it keeps values that occur twice.

## Approach

Count occurrences of every value, then add up the values whose count is exactly one. The Java and C++ references use an `int[101]` array indexed by value; the Python reference uses a `Counter`. Both are the same two passes:

- One pass fills the counts.
- One pass over the possible values (or the distinct keys) adds `x` when `cnt[x] == 1`.

```text
cnt = frequency map of nums
ans = 0
for x, c in cnt:
    if c == 1:
        ans += x
return ans
```

An element contributes to the answer exactly when its frequency is one, and the frequency table records that exactly, so summing those elements is the definition of the answer. Order plays no role, which is why two passes suffice.

## Complexity

- **Time:** $O(n + V)$ with the fixed array, $V = 101$; $O(n)$ expected with the hash map - one pass to count, one to sum.
- **Space:** $O(V)$, i.e. $O(1)$, for the fixed array; $O(n)$ for the `Counter` when values are unbounded.

## Edge cases

- All elements equal (`[1,1,1,1,1]`): every count is 5, answer `0`.
- All distinct: the answer is the total sum (`[1,2,3,4,5]` gives `15`).
- A value occurring three times: still excluded - the rule is exactly once, not at least once.
- Value `100`: the count array needs 101 slots, indices `0..100`.
- Repeated equal values cancel each other completely, no matter how they are spread out.
- A single element is unique and contributes itself.
