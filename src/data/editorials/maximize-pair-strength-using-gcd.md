Choose one pair of distinct indices to maximize `(nums[i] * nums[j]) / gcd(nums[i], nums[j])^2`. With `n <= 2000` there are at most about `2 * 10^6` pairs, which is cheap to enumerate - the trap is overthinking: trying to maximize the product, minimize the gcd, or prune by value order, when the two quantities interact and no greedy ordering is safe.

## The key observation

The strength factors as `(a / g) * (b / g)` where `g = gcd(a, b)` - the product of the two coprime remainders. That is a valid computation shortcut, but at this scale the simplest correct move is exhaustive enumeration: every pair is checked, so no ordering argument is needed.

## Approach

- Loop over all pairs `i < j`.
- For each pair compute `g = gcd(nums[i], nums[j])` and the strength `nums[i] * nums[j] // (g * g)` with integer division - exact, since `g^2` divides the product.
- Track the maximum.

```text
ans = 0
for i in 0 to n - 1:
    for j in i + 1 to n - 1:
        g = gcd(nums[i], nums[j])
        ans = max(ans, nums[i] * nums[j] // (g * g))
return ans
```

The pair strength is fully determined by the two values, so enumerating every unordered pair covers the entire search space; the maximum over all of them is the answer by definition. Integer division is safe because the gcd squared divides the product exactly - `a / g` and `b / g` are integers - so no rounding can distort a comparison. Duplicates are handled naturally: a pair of equal values has `g` equal to the value itself and strength `1`.

## Complexity

- **Time:** `O(n^2 log M)` for the gcd computations, with `M <= 10^5` - roughly `2 * 10^6` Euclidean calls at `n = 2000`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Two equal values, such as `[3, 3]`: strength is `1`.
- A coprime pair: the strength is the plain product, up to `10^10` - use 64-bit integers.
- Values sharing a large gcd: the division shrinks the product substantially.
- `n = 2`: the single pair is the answer.
- Sorted or reverse-sorted input changes nothing - every pair is tried regardless.