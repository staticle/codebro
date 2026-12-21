Count index triples $i < j < k$ with `arr[i] + arr[j] + arr[k] == target`, modulo $10^9+7$. The array has up to 3000 entries, values are in $[0, 100]$, and `target` is at most 300.

The naive $O(n^3)$ triple loop is too slow at the limit (about $2.7 \times 10^{10}$ operations). Sorting plus a two-pointer scan finds value triples, but reconstructing how many index triples each value triple represents is error-prone and duplicates are easily double counted. The reference instead fixes the middle index and uses a frequency table, which counts multiplicities directly and exactly.

## Approach

Fix the middle index `j`. Maintain `cnt`, the frequency of each value strictly after `j`: it starts as the full frequencies, and `arr[j]` is decremented before processing `j`.

For every `i < j`, the needed third value is `c = target - arr[i] - arr[j]`, and every `k > j` with `arr[k] == c` completes a triple, so adding `cnt[c]` counts all of them at once. Values are bounded, so the Java reference uses an `int[101]` and checks `0 <= c <= 100`; the Python reference uses a `Counter` and the slice `arr[:j]` for the left side. Every addition is reduced modulo $10^9+7$.

```text
cnt[x] = number of occurrences of x in arr
ans = 0
for j in 0 .. n-1:
    cnt[arr[j]] -= 1
    for i in 0 .. j-1:
        c = target - arr[i] - arr[j]
        if 0 <= c <= 100:
            ans = (ans + cnt[c]) mod (10^9 + 7)
return ans
```

At the start of iteration `j`, `cnt` equals the frequencies of the suffix `arr[j+1:]`, because exactly the first `j+1` elements have been decremented away. For fixed `i < j`, `cnt[c]` is exactly the number of indices `k > j` with `arr[k] == c`, and each such `(i, j, k)` satisfies `i < j < k` and the sum condition. Conversely every valid triple has a unique middle index `j` and is counted exactly when that `j` is processed, with its unique `i` and one matching `k`. So the total is exact, with no double counting despite duplicate values.

## Complexity

- **Time:** $O(n^2)$ - the inner loop runs $n(n-1)/2$ times.
- **Space:** $O(V)$ with $V = 101$ for the frequency table (the Python `Counter` also holds at most 101 distinct values).

## Edge cases

- Duplicate values: multiplicities are counted, e.g. `[1,1,2,2,2,2]` with target 5 gives 12.
- `c` outside $[0, 100]$: skipped by the Java reference; it can never match.
- All equal, `[5,5,5]` with target 15: 1.
- Target smaller than any achievable sum: 0.
- The true count can exceed 32-bit range, so the modulo is applied at every addition.
