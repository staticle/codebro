You are given at most 12 sorted lists with total length at most 2000. Repeatedly merge two lists `a` and `b` at cost `len(a) + len(b) + |median(a) - median(b)|`, where the median is the left-middle element for even lengths, until one list remains, and minimize the total cost. The trap is greedy merging of closest medians: medians shift after every merge, so a locally good pair is not globally safe. Any merge schedule is a binary tree over the lists, and with `n <= 12` that tree is enumerable by bitmask DP.

## Approach

Index the lists by bits of a mask. For every nonempty mask precompute `cnt[mask]`, the total length, and `med[mask]`, the median of the merged subset. The median is the `((cnt + 1) // 2)`-th smallest element of the union, found by binary searching the sorted distinct values of all elements: for a candidate value, count how many elements are less than or equal to it across the lists in the mask (bisect each sorted list, stopping early once the count reaches the needed rank). The smallest value whose count reaches the rank is exactly that rank-th smallest.

Then run the DP: `f[mask]` is the minimum cost to merge the lists of `mask` into one. For a mask with at least two bits, minimize `f[j] + f[k] + |med[j] - med[k]|` over splits `j`, `k = mask ^ j` with `j <= k`, then add `cnt[mask]`. Singletons get `f = 0`, and the answer is `f[full]`.

```text
vals = sorted distinct values over all lists
for mask in 1 .. 2^n - 1:
    cnt[mask] = sum of len(lists[j]) for j in mask
    need = (cnt[mask] + 1) // 2
    med[mask] = smallest v in vals with
                #{elements <= v among lists in mask} >= need
f[singleton] = 0
for mask with >= 2 bits:
    for each nonempty submask j of mask with j <= mask ^ j:
        k = mask ^ j
        f[mask] = min(f[mask], f[j] + f[k] + |med[j] - med[k]|)
    f[mask] += cnt[mask]
return f[2^n - 1]
```

Correctness: a merge schedule is a binary tree whose leaves are the lists and whose internal nodes are the merges. The length part of a merge costs exactly the merged list's length, `cnt` of that node, and summing over the tree is what the recursive `f[mask] += cnt[mask]` accumulates. The median-gap term depends only on the two children's subsets, so the DP's split captures it exactly; enumerating submasks with `j <= k` visits each unordered split once, and since `j` and `k` are proper submasks they are numerically smaller, so the DP order is valid. The rank-selection binary search returns the exact median even with duplicates, because counting elements `<= v` reaches the rank exactly at the rank-th smallest value.

## Complexity

- **Time:** $O(2^n \cdot n \log V)$ for the medians plus $O(3^n)$ for the DP splits, with $n \le 12$ and $V \le 2000$.
- **Space:** $O(2^n + V)$.

## Edge cases

- Two lists: one merge, one split, and `f[full]` is just the single merge cost.
- Length-1 lists: the median is the element itself.
- Even-length merges use the left-middle median, which the `(cnt + 1) // 2` rank encodes.
- Median gaps reach $2 \cdot 10^9$ and there are up to 11 merges, so totals need 64-bit arithmetic.
