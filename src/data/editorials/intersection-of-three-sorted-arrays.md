Three arrays, each strictly increasing, and the task is to return the values present in all three, sorted. The naive trap is a triple loop, or forgetting that the output must be sorted and duplicate-free. Because each array is strictly increasing, the reference reduces the whole problem to frequency counting.

## The key observation

A value appears at most once in each array. Therefore its total count across the concatenation is at most 3, and it equals 3 exactly when the value is in all three arrays. Filtering `arr1` by that count yields the intersection already in sorted order, since `arr1` is sorted and duplicate-free.

## Approach

Count all values from the three arrays in one frequency map, then walk `arr1` and keep each value whose count is 3.

```text
cnt = frequency counter of arr1 + arr2 + arr3
ans = []
for x in arr1:
    if cnt[x] == 3:
        ans.append(x)
return ans
```

A value `x` is appended exactly when `x` is in `arr1` and its total count is 3. A total of 3 requires one occurrence from each array, because no array repeats a value - so it is in all three. Conversely, any value in all three has count exactly 3 and appears in `arr1`, so it is appended. `ans` is sorted and duplicate-free because `arr1` is.

## Complexity

- **Time:** `O(n1 + n2 + n3)` for counting plus `O(n1)` for the filter.
- **Space:** `O(n1 + n2 + n3)` for the counter; values are bounded by 2000, so a fixed-size count array also works. A three-pointer scan achieves the same time with `O(1)` extra space.

## Edge cases

- No common value: returns `[]`.
- One common value: returns it alone.
- Arrays of very different lengths.
- The common value is the smallest or largest.
- Values up to 2000: a fixed 2001-slot array is safe.
- Strictly increasing input means duplicates within one array never occur, which the counting argument relies on.
