`nums` holds `n` distinct numbers drawn from `0..n`, so exactly one value from that range is absent. Return it. The naive traps are sorting ($O(n \log n)$) or a hash set ($O(n)$ space); the follow-up explicitly asks for linear time and constant extra space, which rules both out. The structure to exploit is that the full range is known in advance.

## Approach

XOR everything: each index `i` from `0` to `n - 1`, each value `nums[i]`, and the extra index `n`. XOR is its own inverse - `a ^ a = 0` and `a ^ 0 = a` - so every value that appears in `nums` also appears once among the indices and cancels. The missing value appears only among the indices, so it survives. The reference Python solution folds `i ^ v` over `enumerate(nums, 1)`, pairing value `v` with `i = index + 1`; that is the same computation shifted by one, since XOR-ing `0` changes nothing. The C++ version seeds the accumulator with `n` and folds `i ^ nums[i]`.

```text
ans = n
for i from 0 to n - 1:
    ans = ans ^ i ^ nums[i]
return ans
```

Let `S` be the set of values present. The accumulator equals `(0 ^ 1 ^ ... ^ n) ^ (xor of S)`. Every element of `S` occurs in both terms and cancels, leaving exactly the one element of `0..n` not in `S` - the missing number. No ordering assumptions are used, which is why the array can be unsorted.

The arithmetic alternative, `n(n+1)/2 - sum(nums)`, is also constant space, but it relies on the sum fitting in the integer type; XOR has no overflow concern, which is why the reference uses it.

## Complexity

- **Time:** `O(n)` - one XOR of an index and a value per element.
- **Space:** `O(1)` - a single accumulator.

## Edge cases

- Missing `0`, as in `[1]`: the accumulator ends at `0`.
- Missing `n`, as in `[0, 1]`: `n` is only introduced by the seed, so it is returned as `2`.
- Single element `[0]`: returns `1`.
- Unsorted input such as `[9, 6, 4, 2, 3, 5, 7, 0, 1]`: order is irrelevant to XOR.
- Values are unique by the constraints, so there is exactly one survivor.
