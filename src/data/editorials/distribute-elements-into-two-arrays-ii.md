This is part I's rule with one crucial change: `greaterCount` asks how many elements in each array exceed the current value, and `n` is now `10^5`. Recomputing that count by scanning an array is `O(n)` per operation, so the naive simulation is `O(n^2)` - about `10^10` steps at the limit. Values only matter through their relative order, so compress them and keep a Fenwick tree of value counts for each array; a rank query then answers `greaterCount` in `O(log n)`.

## Approach

Compress `nums` to sorted unique values `st`. Each Fenwick tree stores how many inserted values have a given rank, supporting point increments and prefix counts. For a value `x` with rank `p = bisect_left(st, x) + 1`, `query(p)` counts inserted elements `<= x` (equal values share the rank), so the number strictly greater is `len(arr) - query(p)`. Compare the two counts and apply the statement's rules: larger count wins, then the shorter array, then `arr1`. Append to the chosen array and update its tree.

```text
st = sorted(unique(nums))
tree1 = Fenwick(size(st)); tree2 = Fenwick(size(st))
tree1.update(rank(nums[0]), +1)
tree2.update(rank(nums[1]), +1)
arr1 = [nums[0]]; arr2 = [nums[1]]
for x in nums[2..n-1]:
    p = rank(x)
    a = len(arr1) - tree1.query(p)
    b = len(arr2) - tree2.query(p)
    if a > b or (a == b and len(arr1) <= len(arr2)):
        arr1.push(x); tree1.update(p, +1)
    else:
        arr2.push(x); tree2.update(p, +1)
return arr1 + arr2
```

The Fenwick invariant is that `query(p)` is the number of inserted elements with rank at most `p`, so `len - query(p)` is exactly `greaterCount` for that array. By induction over the processed prefix, `arr1` and `arr2` contain exactly the elements distributed so far, and each decision reproduces the statement's tie-breaking chain in order. After all elements are placed, concatenation is the required result.

## Complexity

- **Time:** `O(n log n)` - compression sort plus one query and update per element.
- **Space:** `O(n)` for the compressed values, trees, and arrays.

## Edge cases

- Duplicates: equal values are counted by `query(p)` and therefore excluded from the strictly-greater count.
- All values equal: both counts stay `0`, so the shorter array wins and `arr1` wins ties - the result alternates.
- The first two elements are placed unconditionally.
- `n = 3`: one decision, with the length tie-break deciding ties.
