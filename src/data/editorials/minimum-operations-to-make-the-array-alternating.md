An array is alternating when all even indices hold one common value and all odd indices hold a different common value. Each operation rewrites one element to any positive integer, so the task is to keep as many elements as possible. The length is up to 10^5; the trap is choosing the most frequent value of the whole array without noticing that the two parity classes need different values, and that their favourite values may collide.

## Approach

- For each parity class (`nums[0::2]` and `nums[1::2]`), count frequencies and find the best value `k1` with count `c1` and the second best `k2` with count `c2`.
- If the two classes' best values differ, keep both: answer `n - (c1_even + c1_odd)`.
- Otherwise the classes cannot both use their favourite, so one of them falls back to its runner-up: answer `n - max(c1_even + c2_odd, c2_even + c1_odd)`.

```text
top two of nums[0::2] -> (a1, ca1), (a2, ca2)
top two of nums[1::2] -> (b1, cb1), (b2, cb2)
if a1 != b1: return n - (ca1 + cb1)
return n - max(ca1 + cb2, ca2 + cb1)
```

The final array keeps exactly those elements already equal to their parity's target; everything else changes once, so cost = `n - kept`. The two targets must differ. When the classes' most frequent values differ, picking them maximizes the kept elements independently. When they coincide, at least one class must switch, and its best alternative is its second most frequent value; trying each class as the switcher and keeping the better option is optimal. A missing second value has count 0, which also covers an empty odd class when `n = 1` and a class with only one distinct value.

## Complexity

- **Time:** `O(n)` - one counting pass per class.
- **Space:** `O(n)` for the frequency maps (at most the number of distinct values).

## Edge cases

- `n = 1`: the odd class is empty with count 0, so the answer is 0.
- `n = 2`: two elements; if equal, one must change.
- All elements equal, e.g. `[x,x,x,x,x]`: the classes collide, answer 2.
- Already alternating: 0 operations.
- Two values, both classes' top differs: nothing changes.
- Both classes have the same top value but one has no alternative: the fallback count 0 keeps the formula correct.
