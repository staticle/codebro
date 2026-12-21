Wonderful integers are permutations of the digits of `num` that are strictly greater than `num`. Since all permutations have the same length, lexicographic order is numeric order, so the $k$-th smallest wonderful integer is just `num` advanced $k$ times by the next-permutation operation. The remaining task is to count the minimum adjacent swaps between two anagram strings. With up to 1000 digits, simulating swaps or enumerating permutations is hopeless; the naive trap is to swap greedily without a plan and lose count.

## Approach

1. Copy `num` and apply the standard next permutation $k$ times: find the rightmost ascent `s[i] < s[i+1]`, swap `s[i]` with the rightmost later digit larger than it, then reverse the suffix after `i`. This yields the target string.
2. Record, for each digit 0-9, the positions where it occurs in the original `num`, in increasing order.
3. Walk the target left to right; for its `i`-th character take the next unused original position of that digit and store it in `arr[i]`. Matching equal digits in occurrence order (first target occurrence to first original occurrence) is optimal.
4. Return the number of inversions in `arr`: pairs `i < j` with `arr[i] > arr[j]`, counted by the reference's double loop.

```text
s = list(num)
repeat k times:
    i = rightmost index with s[i] < s[i + 1]
    j = rightmost index with s[j] > s[i]
    swap s[i], s[j]
    reverse s[i + 1 ..]
positions[d] = original indices of digit d, in order
used[d] = 0
for i, c in enumerate(s):
    arr[i] = positions[c][used[c]++]
return number of pairs i < j with arr[i] > arr[j]
```

Next permutation produces the smallest permutation larger than the current one, so after $k$ applications `s` is the $k$-th smallest wonderful integer; the statement guarantees it exists.

For the swap count, `arr` maps target positions to source positions. Adjacent swaps in the string correspond exactly to adjacent transpositions in `arr`, and the minimum number of adjacent transpositions needed to sort a permutation is its inversion count: each swap removes at most one inversion, and while inversions remain an adjacent inverted pair exists and can be swapped, so the bound is achieved. Assigning equal digits by occurrence order is optimal: if two equal digits were matched in crossed order, uncrossing their assignments removes a crossing without increasing the inversion count, so an uncrossed matching is never worse.

## Complexity

- **Time:** $O(k n)$ for the permutations plus $O(n^2)$ for the inversion count (or $O(n \log n)$ with a Fenwick tree); with $n, k \le 1000$ this is fine.
- **Space:** $O(n)$ for the digit positions, the mapping and the target.

## Edge cases

- Repeated digits (`"11112"`): occurrence-order matching handles them; for `k = 4` the target is `"21111"` and the answer is 4.
- Leading zeros (`"00123"`): fixed-length lexicographic order still matches numeric order.
- `k = 1`: a single next permutation.
- All digits equal: no wonderful integer exists, but the constraints guarantee the $k$-th one does, so this input cannot occur.
- Digits that never move: their positions match and contribute no inversions.
