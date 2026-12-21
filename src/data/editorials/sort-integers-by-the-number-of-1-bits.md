You are given an integer array `arr` and must sort it ascending by the number of set bits in each value's binary representation, breaking ties by the value itself. With `arr.length <= 500` and values up to $10^4$, almost anything passes, but the naive traps are real: sorting by popcount alone leaves tied groups in whatever order the sort happens to produce, and comparing binary strings lexicographically puts `"10"` before `"1"`, which is wrong.

## The key observation

The required order is exactly lexicographic order on the pair `(popcount(x), x)`. Ties on the first component are broken by the second, and the pair is unique per value, so this is a total order - compute the key once and sort.

## Approach

1. Compute `popcount(x)` for each value - a built-in (`bit_count`, `popcount`) where available, or Kernighan's loop `while x: x &= x - 1; count += 1`.
2. Sort with the composite key `(popcount(x), x)`.
3. The TypeScript reference has no key-function convenience, so it packs both components into one integer: `arr[i] += popcount(arr[i]) * 100000`, sorts numerically, then takes `arr[i] % 100000`. Values are at most $10^4 < 10^5$, so the low part never carries into the popcount part.

```text
for x in arr:
    key[x] = popcount(x) * 100000 + x
sort key ascending
return [k mod 100000 for k in key]
```

Packing is order-preserving: for two values $a, b$ with popcounts $p_a, p_b$, the packed numbers are $p_a B + a$ and $p_b B + b$ with $B = 10^5$ and $0 \le a, b < B$. If $p_a < p_b$ the first is smaller; if $p_a = p_b$ the comparison reduces to $a$ versus $b$. So sorting packed keys gives precisely the required order, and unpacking with the modulo restores the values. Sorting by a total order that agrees with the specification yields the specified output.

## Complexity

- **Time:** $O(n \log n)$ - popcount costs $O(\log \max arr)$ per element, packing is linear, and the comparison sort dominates.
- **Space:** $O(1)$ extra in the packed in-place version (apart from the sort's own stack), or $O(n)$ for a separate key array.

## Edge cases

- All values have the same popcount: the result is plain ascending order.
- `0` has popcount 0 and sorts first.
- Duplicates: equal values have equal keys, and their relative order does not matter.
- The largest allowed value, $10^4$, stays below the packing base $10^5$, so no collision is possible.
