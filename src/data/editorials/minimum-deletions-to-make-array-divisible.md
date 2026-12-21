You may delete any elements from `nums`; the smallest remaining element must divide every element of `numsDivide`. Return the minimum deletions, or `-1` if impossible. Both arrays reach `10^5` elements up to `10^9`, so the naive trap - testing each candidate against every element of `numsDivide` - is `O(n * m) = 10^10` comparisons.

## The key observation

A value `v` divides every element of `numsDivide` exactly when `v` divides their gcd `g = gcd(numsDivide)`. The gcd is computed by folding `gcd` over the array, and every candidate check then collapses to a single modulo.

## Approach

- Fold `gcd` over `numsDivide` to get `g`.
- Sort `nums`.
- Scan in order and return the first index `i` whose value divides `g`.
- If no value divides `g`, return `-1`.

```text
g = 0
for v in numsDivide: g = gcd(g, v)
sort(nums)
for i = 0 to len(nums) - 1:
    if g % nums[i] == 0: return i
return -1
```

`v` divides all of `numsDivide` iff `v | g` is the standard gcd property. After sorting, the first element that divides `g` is the smallest value that can serve as the minimum, and all elements before it are strictly smaller (an equal value would also divide `g` and appear earlier): keeping it requires deleting exactly those `i` elements. Deleting fewer leaves one of those smaller non-dividing values as the minimum, which is invalid. So `i` is both achievable and minimal.

## Complexity

- **Time:** `O(m log C + n log n)` - the gcd fold costs `O(log C)` per element, sorting dominates.
- **Space:** `O(1)` beyond the sort.

## Edge cases

- `g = 1`: only a remaining `1` works; if `nums` contains `1` the answer is `0`.
- No value of `nums` divides `g`: `-1` (e.g. `nums = [4,3,6]`, `numsDivide = [8,2,6,10]`, `g = 2`).
- `numsDivide` has one element: `g` is that element.
- Duplicates in `nums` are fine - the first occurrence of a dividing value wins.
- Every element divides `g` already: `0` deletions.
