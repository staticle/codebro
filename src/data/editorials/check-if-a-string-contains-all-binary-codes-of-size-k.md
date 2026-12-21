We need every binary string of length `k` to occur somewhere as a substring of `s`. With `k` up to 20 there are up to $2^{20}$ codes and `s` can have $5 \cdot 10^5$ characters, so checking each code with a fresh search is $O(2^k \cdot n)$ - far too much. The efficient direction is to enumerate the substrings of `s` instead: there are only `n - k + 1` of them. A useful pigeonhole observation comes first: if the number of windows is smaller than $2^k$, the answer is immediately false, no matter what the string contains.

## Approach

1. Let `m = 2^k` and `n = s.length`. If `n - k + 1 < m`, return false.
2. Insert every length-`k` substring `s[i..i+k-1]` into a hash set.
3. Return true iff the set has exactly `m` distinct entries.

```text
n = len(s); m = 1 << k
if n - k + 1 < m: return false
seen = empty set
for i = 0 .. n-k:
    seen.add(s[i .. i+k-1])
return len(seen) == m
```

The set can only contain binary strings of length `k`, and there are exactly `m` such strings, so its size is at most `m` and equals `m` exactly when every code appears at least once. The early exit is sound because there are only `n - k + 1` windows to begin with. Hence the final equality is exactly the requested condition.

## Complexity

- **Time:** $O(nk)$ with the reference's copied substrings, since each window is sliced and hashed in $O(k)$; a rolling hash would make it $O(n)$.
- **Space:** $O(2^k \cdot k)$ worst case for the stored strings, bounded by the number of distinct windows.

## Edge cases

- `k == 1`: both `"0"` and `"1"` must occur.
- `n < k`: there are no windows at all, so the early check returns false.
- `n - k + 1 == 2^k`: every window must be distinct, so a single repeat is a failure.
- `k == 20`, `n == 5 * 10^5`: the early check fails, since $2^{20} > 5 \cdot 10^5$.
- A string of all zeros: only one code appears, so it fails for any `k >= 1`.
