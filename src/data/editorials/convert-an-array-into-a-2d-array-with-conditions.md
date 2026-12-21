Given `nums`, build a 2D array that uses exactly the elements of `nums`, has distinct integers in every row, and has as few rows as possible; any valid arrangement is accepted. With `n <= 200` this is small, but the minimality condition is the tricky part: a greedy that scans `nums` and opens a new row whenever a duplicate appears can waste rows. For `[1,2,1,2,1]` such a greedy might produce three rows where two would do.

## The key observation

If a value occurs `f` times, its copies must land in `f` different rows, since a row cannot repeat it. So at least `max frequency` rows are needed. Conversely, `max frequency` rows always suffice: assign the `t`-th copy of each value to row `t - 1`. Every row then holds each value at most once.

## Approach

- Count occurrences of each value.
- For a value `x` with count `v`, append `x` to rows `0, 1, ..., v - 1`.
- Create a row on demand the first time some count reaches it.
- Return the rows.

```text
cnt = frequency map of nums
ans = []
for x, v in cnt:
    for i in 0..v-1:
        if len(ans) <= i:
            ans.append([])
        ans[i].append(x)
return ans
```

Each element of `nums` is placed exactly once: `x` with count `v` appears in rows `0..v-1`. A row receives `x` only from the single iteration `i` equal to that row index, so rows stay duplicate-free. The number of rows is the largest count, which is the lower bound proved above, hence minimal. Rows may differ in length, which the conditions allow.

## Complexity

- **Time:** `O(n)` - one pass to count and one append per element.
- **Space:** `O(n)` - the frequency map and the output.

## Edge cases

- All elements distinct: one row containing everything.
- All elements equal: `n` rows of one element each.
- `n = 1`: a single row with the single value.
- Values that never repeat: they only appear in row `0`.
- A value with the maximum count: it determines the row count and fills every row.
- Row order and element order are unconstrained, so any valid answer is acceptable.
