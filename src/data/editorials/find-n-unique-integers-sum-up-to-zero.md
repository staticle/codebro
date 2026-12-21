Given an integer `n` (at most 1000), return any array of `n` unique integers that sum to zero. The word that matters is *any*: the problem asks for one valid construction, not a search over all arrays. The naive trap is to generate candidate arrays and test their sum, or to start from `n` zeros - zeros are not unique, so that fails for every `n > 1`. A direct pairing argument gives an answer in one pass.

## Approach

Walk `i` from `1` to `n // 2` and emit the pair `i, -i`. Each pair contributes exactly zero to the sum and its elements are distinct from every other pair's. If `n` is odd, one slot remains, so append `0`. The reference solution does exactly this: `for i in range(n >> 1)` appends `i + 1` and `-(i + 1)`, then appends `0` when `n & 1`.

```text
ans = []
for i = 1 to n // 2:
    ans.append(i)
    ans.append(-i)
if n is odd:
    ans.append(0)
return ans
```

Every emitted pair sums to zero, so the total is zero regardless of how many pairs there are. The values are unique: positives are exactly `1..n//2`, negatives are exactly `-1..-n//2`, and `0` appears only in the odd case. The length is `2 * (n // 2) + (n mod 2) = n`, so the construction satisfies all three requirements at once.

## Complexity

- **Time:** `O(n)` - one append per output element.
- **Space:** `O(1)` auxiliary beyond the returned array, which holds `n` elements.

## Edge cases

- `n = 1`: the loop is empty and the odd branch returns `[0]`.
- `n = 2`: returns `[1, -1]`, with no zero.
- Even `n`: pairs alone fill the array, so no zero is added.
- Odd `n`: exactly one zero is added, keeping values unique.
- Large `n` (1000): 500 pairs, well inside the constraint.
