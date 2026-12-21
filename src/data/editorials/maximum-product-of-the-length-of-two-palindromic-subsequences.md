Given a string of at most 12 characters, split its indices into two disjoint groups so that each group, read in order, is a palindrome, and maximize the product of the group sizes. With `n <= 12` there are only `2^n = 4096` index subsets, so exhaustive search is intended - but the naive traps are real. Generating subsequence strings, testing palindromicity on strings and comparing every pair of disjoint subsequences duplicates work, and checking disjointness by character value instead of by index silently allows reusing one occurrence twice.

## Approach

Represent each subsequence by its index set, as a bitmask.

1. Precompute `pal[mask]` for every nonzero mask: walk two pointers from the ends, skipping indices not in the mask, and compare the selected characters inward. The mask selects a palindrome exactly when this test never finds a mismatch.
2. For every palindromic mask, let `rest` be its complement and iterate over every submask of `rest`. If the submask is also palindromic, update the answer with `popcount(mask) * popcount(sub)`.

```text
n = len(s)
pal = [true] * 2^n
for mask in 1 .. 2^n - 1:
    i = 0; j = n - 1
    while i < j:
        while i < j and bit i of mask is 0: i += 1
        while i < j and bit j of mask is 0: j -= 1
        if i < j and s[i] != s[j]:
            pal[mask] = false
            break
        i += 1; j -= 1

ans = 0
for mask in 1 .. 2^n - 1:
    if not pal[mask]:
        continue
    rest = (2^n - 1) ^ mask
    sub = rest
    while sub:
        if pal[sub]:
            ans = max(ans, popcount(mask) * popcount(sub))
        sub = (sub - 1) & rest
return ans
```

`pal[mask]` is set false exactly when the selected characters differ at some symmetric position: the pointers only ever stand on selected indices, and they pair the outermost selected character with the outermost from the other end, then the next pair, and so on. A sequence is palindromic when every such pair matches, and a middle character (when `i == j`) needs no partner.

For the product, any two disjoint subsequences are exactly a pair `(mask, sub)` with `sub` a subset of the complement of `mask`, and `sub = (sub - 1) & rest` enumerates all submasks, including the empty one which the `while sub` loop skips. The product of popcounts is the product of the subsequence lengths, so the maximum over all palindromic pairs is the answer. Empty subsequences are never useful, since a single character already yields a product of at least 1.

## Complexity

- **Time:** `O(2^n * n)` to fill the palindrome table plus `O(3^n)` for the pair enumeration, since `sum over masks of 2^(n - |mask|) = 3^n`; with `n = 12` that is 531,441 submask steps.
- **Space:** `O(2^n)` for the table.

## Edge cases

- `s = "bb"`: each subsequence is one `b`, product 1.
- All characters equal, like `"aaaa"`: best split is 2 and 2, product 4.
- All characters distinct, like `"ab"`: product 1.
- A mask with one bit is always palindromic, so the answer is at least 1 for `n >= 2`.
- Masks that pick non-contiguous indices are handled by the skipping pointers, so gapped subsequences count.
- The full mask is palindromic only if the whole string is; the complement is then empty and contributes nothing.
