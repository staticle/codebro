We are given up to 100 arrays, each strictly increasing and made of values from 1 to 100, and must return the longest common subsequence of all of them. The familiar LCS dynamic program is a trap here: it is defined for two sequences, and extending it to many arrays means a table indexed by one position per array, which is hopeless. A pairwise merge-and-intersect is also subtly wrong unless the intersection is re-checked against every array.

## The key observation

Every array is strictly increasing, so a value occurs at most once per array. That makes "present in the array" a yes/no fact rather than an ordering question: a value belongs to every array exactly when its total number of occurrences across all rows equals the number of rows. Any common subsequence can only use values present in all arrays, and conversely the set of such values, listed in increasing order, is itself a common subsequence, because every array contains those values in increasing order. So it is the unique longest one, and no DP is needed.

## Approach

Count how many rows contain each value with a 101-slot frequency array, then emit the values counted once per row:

```text
cnt[1..100] = 0
for each row in arrays:
    for each x in row:
        cnt[x] += 1

ans = []
for x from 1 to 100:
    if cnt[x] == arrays.length:
        ans.append(x)
return ans
```

The counting invariant is that `cnt[x]` is the number of rows containing `x`: each row contributes at most one because it is strictly increasing. After the scan, the second loop visits values in increasing order, so `ans` is sorted, and each row contains every emitted value in that same order, which makes `ans` a common subsequence. Any common subsequence uses only values that occur in every row, so it is a subset of `ans` and cannot be longer. Hence `ans` is a longest common subsequence.

## Complexity

- **Time:** $O(S + 100)$ where $S$ is the total number of elements across all arrays - one pass to count and one fixed-size pass to collect.
- **Space:** $O(100)$ for the counter, independent of the input size.

## Edge cases

- Disjoint arrays such as `[[1,2,3,4,5], [6,7,8]]` return `[]`.
- Arrays that share a single value return exactly that value.
- When all arrays are identical, the answer is the array itself.
- A row of length 1 still votes for its single value.
- Values at the bounds 1 and 100 are handled by sizing the counter to 101 and scanning inclusively.
- Duplicated values cannot occur inside a row by the constraints, which is what makes the count-equals-rows test exact.
