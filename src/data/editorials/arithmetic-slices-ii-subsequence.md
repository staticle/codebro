We must count all arithmetic subsequences of `nums` with at least three elements - subsequences by index, so equal values at different positions are distinct. With `n <= 1000`, the naive trap is enumerating subsequences (`2^n`) or extending every triple (`O(n^3)`). The key is to count by their last two elements: a length-3-or-more arithmetic subsequence ending at `i` is determined by its previous element `j` and a prefix ending at `j` with the same common difference. Dynamic programming over `(index, difference)` captures exactly that.

## Approach

Let `f[i][d]` be the number of arithmetic subsequences of length at least two that end at index `i` with common difference `d`. For each pair `j < i` with `d = nums[i] - nums[j]`:

- Every subsequence counted in `f[j][d]` can be extended by `nums[i]`, producing a valid arithmetic subsequence of length at least three: add `f[j][d]` to the answer.
- The pair `(j, i)` itself is a length-two arithmetic subsequence with difference `d`: add `f[j][d] + 1` to `f[i][d]`.

```text
f = array of n empty maps
answer = 0
for i from 0 to n-1:
    for j from 0 to i-1:
        d = nums[i] - nums[j]
        answer += f[j][d]
        f[i][d] += f[j][d] + 1
return answer
```

Why it is correct: every arithmetic subsequence of length at least three has a unique last index `i` and unique penultimate index `j`. Its prefix ending at `j` has length at least two and the same difference `d`, so it is counted once in `f[j][d]`, and the pair `(j, i)` is processed exactly once. The recurrence counts each such extension once, and `f` is built in increasing `i` so all prefixes are complete before they are used. Length-two subsequences are deliberately stored in `f` but never added to the answer, which keeps the count restricted to length at least three. This is why the answer for `[2,4,6,8,10]` is `7`: four triples, two quadruples, one quintuple, plus the non-consecutive `[2,6,10]`.

## Complexity

- **Time:** `O(n^2)` - one hash-map lookup and update per ordered pair.
- **Space:** `O(n^2)` worst case - each `f[i]` can hold up to `i` distinct differences.

## Edge cases

- `n < 3`: no pair of loops ever extends anything, the answer stays `0`.
- All equal values (`[7,7,7,7,7]`): difference `0` everywhere and the answer is `16`, every subsequence of length at least three.
- Negative numbers: differences are signed and used as ordinary keys.
- Huge differences: with values near `-2^31` and `2^31 - 1`, `nums[i] - nums[j]` exceeds 32 bits, so compute and store `d` in a 64-bit type.
- Duplicate values: indices stay distinct because only `j < i` pairs are considered.
- Very large `f` entries are possible with many duplicates even when the final answer fits 32 bits; use wide counters.
