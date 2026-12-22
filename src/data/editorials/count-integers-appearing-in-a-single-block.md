An integer `x` is special when all occurrences of `x` in `nums` form one contiguous block; count the distinct special values. Both `n` and the values are at most 100. The naive per-value scan - collect positions and check that `max - min + 1` equals the count - already passes, but it invites off-by-one mistakes and rescans the array for every distinct value. A single run-based pass answers every value at once.

## Approach

- Walk `nums` once. A new run starts at index `i` when `i == 0` or `nums[i] != nums[i-1]`.
- At each run start, increment a counter for `nums[i]`.
- After the pass, `cnt[x]` is the number of maximal blocks of `x`.
- Sum `1` for every value with `cnt[x] == 1`.

```text
cnt = [0] * 101
for i in 0..n-1:
    if i == 0 or nums[i] != nums[i-1]:
        cnt[nums[i]] += 1
ans = 0
for x in 1..100:
    if cnt[x] == 1: ans += 1
return ans
```

Occurrences of `x` form a single contiguous block exactly when `x` occupies exactly one maximal run: within a run all neighbors are equal, and two different runs of the same value must be separated by at least one element of another value, so they are genuinely distinct blocks. The counter increments once per run, so `cnt[x] == 1` is precisely the definition of special. Values that never occur have count 0 and are not counted.

## Complexity

- **Time:** `O(n + V)` with `V = 100` (or `O(n)` with a hash map).
- **Space:** `O(V)` for the counter array.

## Edge cases

- Single element: one block, answer 1.
- All elements equal: one block, answer 1.
- `[1,2,1,2]`: both values have two blocks, answer 0.
- `[2,2]`: `2` occupies one block of length 2, so it is special - a block does not need length 1.
- `[1,2,2,1]`: only `2` is special.
- A value appearing once between others (`[1,5,1]`): `5` is special, since its single occurrence is one block.
- Alternating values with a single middle block: only the value whose two sides are separated fails.
