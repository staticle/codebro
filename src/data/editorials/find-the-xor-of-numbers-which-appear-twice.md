Each value in `nums` appears either once or twice, and we must return the XOR of exactly the values that appear twice, or `0` if there are none. Searching for matching pairs with a nested loop is `O(n^2)` and is the trap; XORing the whole array is also wrong, because a value appearing once would survive in the result even though it is not a duplicate.

## The key observation

XOR is associative and commutative with `x ^ x = 0` and `x ^ 0 = x`. Therefore the XOR of a set of values does not depend on order, and each value's contribution is determined solely by how many times we include it. Values are at most 50, so a small frequency table identifies duplicates exactly: since each value occurs at most twice, a count reaching 2 means "this value is a duplicate".

## Approach

Count occurrences in an array of 51 counters. Whenever a counter becomes exactly 2, XOR that value into the answer. After the pass, the answer holds the XOR of all duplicated values.

```text
cnt = [0] * 51
ans = 0
for x in nums:
    cnt[x] += 1
    if cnt[x] == 2:
        ans ^= x
return ans
```

The invariant is that after processing a prefix, `ans` equals the XOR of the values that have appeared exactly twice in that prefix. A value first seen contributes nothing; its second sighting triggers exactly one XOR. Since no value appears three times, no value can be toggled back out, and the final `ans` is the XOR of precisely the duplicated values. Order independence of XOR guarantees the result matches the definition regardless of where the duplicates sit in the array.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - 51 counters, independent of `n`.

## Edge cases

- No duplicates: the answer is `0`, the XOR identity.
- `[1, 1, 2, 2]`: duplicates `1` and `2` XOR to `3`.
- `[1, 2, 1, 3]`: only `1` is duplicated, so the answer is `1`.
- A duplicate of `0` would be invisible, but values are at least 1, so the sentinel is safe.
- Duplicates of even and odd values mix freely; XOR handles them bitwise with no special cases.
- `n = 1`: no value can appear twice, so the answer is `0`.
