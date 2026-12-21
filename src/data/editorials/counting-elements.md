Given an integer array, count how many elements `x` have `x + 1` also present. Duplicates count individually: in `[1,1,2,2]` both 1s count because 2 exists, and both 2s do not because 3 does not. Values are bounded by 1000 and the length by 1000.

The naive solution scans the array for every element to look for its successor, which is $O(n^2)$ - fine at $n = 1000$ but wasteful, and it repeats work for duplicates. The observation that matters is that membership is the only question, so a frequency table answers it in constant time.

## Approach

1. Build a frequency count of every value.
2. For each distinct value `x` with frequency `v`, add `v` to the answer if `x + 1` is present with positive frequency.
3. Return the total.

The Python reference uses `Counter`; the Java and C references use an array of size 1001 because the constraints bound values by 1000 - the same idea with a fixed table.

```text
cnt = frequency count of arr
ans = 0
for x, v in cnt:
    if cnt[x + 1] > 0:
        ans += v
return ans
```

Distinct values partition the array, so each element is examined exactly once through its value's multiplicity. An element with value `x` is counted precisely when `x + 1` occurs, which is precisely the problem's condition - all `v` copies of `x` satisfy it simultaneously, so adding the multiplicity is exact for duplicates. Values with no successor contribute zero, and a value's own presence is never mistaken for its successor's because the lookup is `x + 1`.

## Complexity

- **Time:** $O(n)$ expected - one pass to count and one pass over the distinct values, with hash lookups; $O(n + V)$ with a fixed array over the value range.
- **Space:** $O(n)$ for the hash map, or $O(V) = O(1000)$ for the array variant.

## Edge cases

- No consecutive pair, `[1,1,3,3,5,5,7,7]`: every lookup misses, answer 0.
- Duplicates of a counted value, `[1,1,2]`: answer 2 - both 1s count.
- Strictly increasing run, `[1,2,3]`: 1 and 2 count, 3 has no 4, answer 2.
- Value 0: looks up 1, which is a valid entry of the table.
- Maximum value 1000: its successor 1001 is out of range, but the array variant is sized 1001 and the lookup simply reads a zero slot - answer unaffected.
- Single element: always 0, since `x + 1` cannot be present.
