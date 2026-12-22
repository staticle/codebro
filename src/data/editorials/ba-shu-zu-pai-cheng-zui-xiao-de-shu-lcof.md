Concatenate the positive integers of `nums` in some order into the numerically smallest string, keeping any leading zeros. The tempting sort by value or by string is wrong: for `[32, 3]`, lexicographic order gives `"332"` while `"323"` is smaller. The correct question is not which number is smaller, but which number should come first in the concatenation - and the reference encodes that directly as a comparator.

## Approach

Convert every number to a string and sort with the comparator `a` before `b` iff `a + b < b + a` (concatenation order). Then join. Python's `sort` takes only a key, so the reference wraps the comparator with `functools.cmp_to_key`.

```text
parts = [str(x) for x in nums]
sort parts with comparator:
    a before b if a + b < b + a
return "".join(parts)
```

Why the comparator is the right one: consider any arrangement that is optimal. If two adjacent blocks `a, b` had `b + a < a + b`, swapping them would change only that segment and produce a strictly smaller whole string - contradiction. So in an optimal arrangement every adjacent pair satisfies `a + b <= b + a`, i.e. the arrangement is sorted by this comparator. The relation is a total order: comparing `a + b` with `b + a` is the same as comparing the infinite repetitions `aaaa...` and `bbbb...` lexicographically, which is transitive (ties happen exactly when one string is a power of the other, and then either order gives the same result).

The reference comparator returns 1 instead of 0 on ties, which is harmless: equal-priority strings produce identical concatenations in either order, so the join is unaffected.

## Complexity

- **Time:** `O(n log n)` comparisons, each comparing strings of at most `2d` characters, where `d` is the longest number's digit count - so `O(n log n · d)`.
- **Space:** `O(nd)` for the string list and the joined result.

## Edge cases

- A single number: its string.
- Zeros: `[0, 0]` returns `"00"`, `[10]` returns `"10"` - leading zeros are kept deliberately, per the statement.
- All numbers equal: any order yields the same string.
- Mixed lengths (`[3, 30, 34, 5, 9]`): returns `"3033459"`, the sample.
- `[10, 2]`: returns `"102"` - numeric sorting would have produced `"210"`.
