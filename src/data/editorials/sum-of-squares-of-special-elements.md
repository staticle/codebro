`nums` is 1-indexed with length `n`, and `nums[i]` is special when `i` divides `n`. Return the sum of the squares of all special elements. The naive traps are indexing confusion - `nums` is described 1-based while the array is stored 0-based, so the value for index `i` is `nums[i-1]` - and testing the wrong divisibility direction (`nums[i] % n` instead of `n % i`). The constraints are tiny (`n <= 50`), so there is no need for a divisor-pair optimization; a single pass is enough.

## Approach

- Let `n = nums.length` and `ans = 0`.
- For `i` from 1 to `n`: if `n % i == 0`, add `nums[i - 1] * nums[i - 1]` to `ans`.
- Return `ans`.

```text
n = length(nums)
ans = 0
for i from 1 to n:
    if n % i == 0:
        ans += nums[i - 1] * nums[i - 1]
return ans
```

This is a direct transcription of the definition: the loop visits every 1-based index exactly once and adds exactly the squares of those that divide `n`, so nothing is skipped or double counted. For `nums = [1, 2, 3, 4]`, `n = 4` and the special indices are 1, 2 and 4, giving $1 + 4 + 16 = 21$. Indices `1` and `n` are always special, so `ans` is at least `nums[0]^2 + nums[n-1]^2` (one term when `n = 1`).

## Complexity

- **Time:** $O(n)$ - one modulo and at most one multiplication per index.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: index 1 divides 1, answer `nums[0]^2`.
- `n` prime: only indices 1 and `n` are special.
- `n` a perfect square: `i = sqrt(n)` is counted once, not twice.
- Values up to 50: squares are at most 2500 and the total fits easily in a 32-bit integer.
- Repeated values: each special index contributes independently.
