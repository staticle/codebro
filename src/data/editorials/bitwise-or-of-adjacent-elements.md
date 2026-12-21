Given `nums` of length `n`, return an array `answer` of length `n - 1` where `answer[i] = nums[i] | nums[i + 1]`. This is a direct pairwise fold: each output slot is owned by exactly one adjacent pair. The only real traps are allocating `n` slots or reading `nums[i + 1]` at `i = n - 1`, so the loop must stop at index `n - 2`. Constraints are tiny (`2 <= n <= 100`, `0 <= nums[i] <= 100`), so the linear pass is far below any limit and no cleverness is needed; the examples `[1,3,7,15] -> [3,7,15]` and `[8,4,2] -> [12,6]` show the OR combining bits from both neighbors (`8 | 4 = 12`, `4 | 2 = 6`).

## Approach

- Allocate the result with exactly `n - 1` entries.
- Walk `i` from `0` to `n - 2`.
- Store `nums[i] | nums[i + 1]` at `answer[i]`.
- Return the result.

```text
answer = new array of length n - 1
for i in 0 .. n - 2:
    answer[i] = nums[i] | nums[i + 1]
return answer
```

Each slot is filled by construction with the OR of the only adjacent pair starting at that index, and the map `i -> (i, i + 1)` is a bijection between `[0, n-2]` and the `n - 1` adjacent pairs, so every pair appears exactly once and no other value is produced. Bitwise OR is applied per bit: bit `h` of the output is set exactly when bit `h` is set in either operand, which is the definition of `nums[i] | nums[i + 1]`. Since no slot is read before it is written, and the loop bound never touches `nums[n]`, the construction cannot go out of bounds.

## Complexity

- **Time:** `O(n)` - one OR per adjacent pair.
- **Space:** `O(n)` for the returned array, `O(1)` auxiliary.

## Edge cases

- `n = 2`: returns a single element, `[nums[0] | nums[1]]`.
- Zeros: `0 | x = x`, so a zero neighbor contributes nothing.
- Equal neighbors: `x | x = x`; duplicates are harmless.
- Values up to `100` use at most seven bits, so the result is at most `127`; the logic is unchanged for larger integers as long as the language's bitwise operators are used on integer types.
