For every query `(index, k)`, mark `index` if it is still unmarked, then mark the `k` unmarked elements with the smallest values (smallest indices on ties), and append the sum of all still-unmarked elements. With `n, m <= 10^5`, rescanning the array for the `k` smallest on every query is `O(nm)` and far too slow. Re-sorting after each query is no better. The reference sorts once and sweeps.

## Approach

Keep three pieces of state:

- `s`, the sum of unmarked values;
- `mark`, a boolean per index;
- `arr`, all `(value, index)` pairs sorted ascending - the exact order in which the queries want elements marked.

A pointer `j` walks `arr` forward. For a query `(index, k)`:

- If `index` is unmarked, mark it and subtract `nums[index]` from `s`.
- While `k > 0` and `j < n`, inspect `arr[j]`: if it is already marked, just advance `j`; otherwise mark it, subtract its value, decrement `k`, and advance `j`.

```text
s = sum(nums)
mark = [False] * n
arr = sorted((value, i) for i, value in enumerate(nums))
j = 0
ans = []
for index, k in queries:
    if not mark[index]:
        mark[index] = True
        s -= nums[index]
    while k > 0 and j < n:
        if not mark[arr[j].index]:
            mark[arr[j].index] = True
            s -= arr[j].value
            k -= 1
        j += 1
    ans.append(s)
```

Why correct: `arr` is in exactly the priority order the problem specifies, and the pointer never moves backward. An element passed at `j` is already marked, and marking is permanent, so skipping it costs nothing. Each unmarked element is consumed in increasing `(value, index)` order - precisely the smallest-value-smallest-index rule - and `s` is always the sum of the unmarked set because every mark subtracts exactly once.

## Complexity

- **Time:** `O(n log n + m)` - one sort plus one linear sweep over `arr` shared by all queries.
- **Space:** `O(n)` for the sorted pairs and the flags.

## Edge cases

- An explicitly requested index that is already marked: no double subtraction.
- `k` larger than the unmarked leftovers: the loop ends at `j == n` and the sum reaches 0.
- Duplicate values: pair ordering marks the smallest index first.
- `n = m = 1`.
- The sum can reach `10^10`, so C++ needs `long long`.
