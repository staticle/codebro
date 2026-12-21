Count index pairs whose values are almost equal: one of the two numbers can be made equal to the other by at most one swap of two digits, and leading zeros after the swap are allowed. With `n <= 100` and values up to `10^6`, even checking every pair directly fits - but the reference uses a neighborhood-and-counter idea that is worth explaining, because it is exactly what the harder version needs.

## The key observation

For a number `x`, precompute the set of values reachable from `x` with zero or one swap: `x` itself plus every integer obtained by swapping one pair of digit positions (parsing the possibly leading-zero string back to an integer). Two numbers are almost equal exactly when one lies in the other's set. A swap is its own inverse, so equal-length numbers reach each other symmetrically; the sets are asymmetric only because a longer number can be swapped into a shorter one by creating leading zeros. Sorting the array and always testing the later number's set against earlier numbers covers every pair in one direction that is nevertheless complete.

## Approach

Sort `nums`, then iterate keeping a hash map `cnt` of values already seen. For each `x` build `vis` - at most `1 + d(d-1)/2` values with `d <= 7` digits - add `cnt[y]` for every `y` in `vis`, and finally increment `cnt[x]`. Equal values pair with each other because `x` is in its own `vis`.

```text
sort(nums)
cnt = {}
ans = 0
for x in nums:
    vis = {x}
    s = digits of x
    for j in 0..len(s)-1:
        for i in 0..j-1:
            swap(s[i], s[j])
            vis.add(int(s))
            swap(s[i], s[j])
    for y in vis:
        ans += cnt[y]   // 0 if absent
    cnt[x] += 1
return ans
```

Processed in sorted order, when `x` is handled `cnt[y]` is the number of earlier occurrences of `y`, and each earlier `y <= x` is almost equal to `x` iff `y` is in `vis(x)`: `y` has at most as many digits, a swap in `y` cannot produce a longer `x`, and for equal lengths swaps are invertible. So the inner sum adds exactly the number of almost-equal pairs whose larger element is `x`, and every pair is counted once at its later element. Repeated values contribute `C(freq, 2)` overall.

## Complexity

- **Time:** `O(n log n + n d^3)` with `d <= 7` - `O(d^2)` swaps per number, each building and parsing a string in `O(d)`; sorting dominates in practice.
- **Space:** `O(n)` for the map plus `O(d^2)` for the current set.

## Edge cases

- Duplicates: `[1,1,1,1,1]` gives `10 = C(5,2)`.
- Leading zeros: 3 and 30 are almost equal (30 becomes 03 = 3), as are 1 and 10.
- Single-digit numbers: `vis = {x}`, so only exact duplicates pair.
- 123 and 231: a 3-cycle cannot be fixed with one swap, so this pair is not counted.
- Swapping equal digits reproduces `x`; the set deduplicates it.
- 1000000 has 7 digits and is the widest case.
