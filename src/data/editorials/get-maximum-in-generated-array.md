You are given `n` and must build a 0-indexed array `nums` of length `n + 1` from two seeds, `nums[0] = 0` and `nums[1] = 1`, and two rules: `nums[2i] = nums[i]` and `nums[2i + 1] = nums[i] + nums[i + 1]` for every index within bounds. Return the largest value in the finished array. With `n <= 100` the array is tiny, so speed is not the difficulty - correct generation is. The trap is translating the rules into plain recursion, where `f(i)` calls `f(i)` and `f(i + 1)` and the same indices are recomputed over and over, plus mishandling `n = 0` and `n = 1`, where the general rules have nothing to fill.

## Approach

Every index `i >= 2` reads only `h = i >> 1 = floor(i / 2)` and, for odd `i`, `h + 1`. Both are strictly smaller than `i`, so a single increasing pass from `2` to `n` computes each entry exactly once - memoization is free because the array itself is the memo. The reference short-circuits `n < 2` (returning `n`, since the arrays are `[0]` and `[0, 1]`), seeds `nums[1] = 1`, fills even indices by copying and odd indices by adding the two children of `h`, and finally takes the maximum of the whole array.

```text
if n < 2: return n
nums = [0] * (n + 1)
nums[1] = 1
for i in 2..n:
    h = i >> 1
    if i is even:
        nums[i] = nums[h]
    else:
        nums[i] = nums[h] + nums[h + 1]
return max(nums)
```

The loop maintains the invariant that after processing `i`, `nums[0..i]` matches the definition. The seeds are correct by construction. For the step, `h < i` always, and for odd `i >= 3`, `h + 1 = (i + 1) / 2 <= i - 1`, so both operands are already correct; the assignment therefore reproduces the rule for index `i`. By induction the entire array is correct, and the maximum of a correct array is the answer. The `n < 2` branch is separate because the loop would start past the end and `nums[1]` does not exist when `n = 0`.

## Complexity

- **Time:** `O(n)` - each index is computed once with constant work, followed by one `O(n)` maximum.
- **Space:** `O(n)` for the array; the maximum could be tracked on the fly, but the array is needed by the recurrence anyway.

## Edge cases

- `n = 0`: return `0`, the array's only element.
- `n = 1`: return `1`.
- `n = 2`: only the even rule runs; `nums = [0, 1, 1]`, answer `1`.
- `n = 3`: the first odd index reads `nums[1]` and `nums[2]`, both already computed.
- `n = 100`: the largest allowed input, still trivial.
- Even indices always read one value; odd indices always read two.
