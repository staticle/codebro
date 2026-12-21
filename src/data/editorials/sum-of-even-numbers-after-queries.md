You are given an integer array `nums` and a list of queries, each a pair `[val, index]`. For every query you first add `val` to `nums[index]`, then report the sum of all even values in `nums`. Both arrays have at most $10^4$ entries, which is the constraint that matters: recomputing the even sum from scratch after each query is $O(nq) = 10^8$ additions, the naive trap, even though a query changes exactly one element. Keeping the sum incrementally reduces the work to one pass.

## Approach

- Compute `s`, the sum of the even elements of `nums`, once.
- For each query `[v, i]`: if `nums[i]` is even, subtract it from `s`; then `nums[i] += v`; if the new value is even, add it to `s`; append `s` to the answer.
- Parity checks use `x % 2 == 0`, which is true exactly for even `x` in every reference language, including negative values such as `-4`.

```text
s = sum of x in nums where x % 2 == 0
ans = []
for (v, i) in queries:
    if nums[i] % 2 == 0: s -= nums[i]
    nums[i] += v
    if nums[i] % 2 == 0: s += nums[i]
    ans.push(s)
return ans
```

The invariant is that before each query `s` equals the sum of the even elements of `nums`. Only `nums[i]` can change, so removing its old contribution when it was even and adding its new one when it is even leaves `s` equal to the new sum; the two conditions together handle the even-to-odd, odd-to-even and even-to-even transitions, and an odd-to-odd change touches nothing. Each appended value therefore answers that query, and induction over the queries proves all answers correct.

## Complexity

- **Time:** `O(n + q)` - one initial pass and constant work per query.
- **Space:** `O(1)` auxiliary besides the output array.
- **Bounds:** after all queries $|nums[i]| \le 10^4 + 10^4 \cdot 10^4 = 10^8$, which fits a 32-bit integer.

## Edge cases

- `nums = [1]`, query `[4, 0]`: the value becomes 5, so the even sum is 0.
- Even to odd: the element is removed from `s` and nothing is added back.
- Odd to even: the element is added.
- Even to even: removed at the old value and re-added at the new one.
- Negative even values count: `-2` contributes `-2`.
- Adding an even `val` to an odd element keeps it odd; adding an odd `val` flips parity.
- The reference mutates `nums` in place, so a caller that needs the original must copy it first.
