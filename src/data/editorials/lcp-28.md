The quotes are `nums` and the budget is `target`; Xiaokou buys exactly two parts, so count unordered index pairs `i < j` with `nums[i] + nums[j] <= target`, modulo $10^9+7$. With up to $10^5$ parts, enumerating pairs is $O(n^2)$ and too slow. The naive trap has two faces: counting ordered pairs (`(i, j)` and `(j, i)` separately) doubles the answer, and taking the modulo at every step is unnecessary because the raw count is at most $\binom{10^5}{2} \approx 5 \times 10^9$, which fits a 64-bit integer.

## Approach

Sort the array and use two pointers, `i` at the cheapest part and `j` at the most expensive. The key is that if `nums[i] + nums[j]` already exceeds the budget, then `nums[j]` cannot pair with anything left - `nums[i]` is the smallest remaining value - so `j` is safely discarded. Otherwise `nums[i]` pairs with every index from `i+1` through `j`, giving `j - i` plans at once, and then `i` advances.

```text
sort nums ascending
i = 0
j = len(nums) - 1
res = 0
while i < j:
    if nums[i] + nums[j] > target:
        j -= 1
    else:
        res += j - i
        i += 1
return res mod 1e9+7
```

Why the count is exact: at every moment the uncounted valid pairs are exactly those inside the window `[i, j]`. If the two ends overflow, no partner in the window can rescue `j`, so dropping it loses nothing. If they fit, `i` pairs with all of `i+1..j` - sorted order guarantees those sums are no larger - and each such pair is counted once, with `i` as the smaller index. Dropping `i` afterwards is safe because all its pairs are counted. When `i >= j` no pair remains.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$ for the sweep.
- **Space:** $O(1)$ beyond the sort (or $O(\log n)$ for a typical sort's stack).

## Edge cases

- No pair fits: `0`.
- Every pair fits: $n(n-1)/2$.
- Duplicate quotes: still counted by index, which the two-pointer count handles naturally.
- `target` smaller than the two cheapest parts: the window shrinks to nothing.
- The modulo actually wraps: an initial count of $1000000008$ returns `1`.
- Exactly two parts: either `1` or `0`.
