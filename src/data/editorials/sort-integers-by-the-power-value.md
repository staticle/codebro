The power of an integer `x` is the number of steps to reach 1 under `x -> x/2` for even `x` and `x -> 3x+1` for odd `x`. Given `lo`, `hi`, `k`, return the `k`-th number in `[lo, hi]` sorted by power ascending, ties by value ascending.

The naive trap is a comparator that recomputes the power of both operands on every comparison: powers take many steps and a comparison sort performs $O(r \log r)$ of them. The reference computes each power once and sorts by the stored values.

## Approach

1. Define `power(x)` as a literal simulation of the rule until `x == 1`, counting steps. The reference memoizes it per starting value (Python's `@cache`; the Java helper is plain but called once per element).
2. Sort the integers `lo .. hi` by the pair `(power(x), x)`.
3. Return the element at index `k - 1`.

Python's `sorted(range(lo, hi + 1), key=f)` relies on the range being generated in increasing order and on the sort being stable, so equal powers stay in ascending value order; the Java comparator spells the tie-break out as `fa == fb ? a - b : fa - fb`.

```text
power(x):
    steps = 0
    while x != 1:
        x = x / 2 if x even else 3 * x + 1
        steps += 1
    return steps

order = [lo .. hi]
sort order by (power(x), x)
return order[k - 1]
```

The sort key is exactly the ordering the problem defines - power first, value second - so the `k`-th element of the sorted list is the answer by definition. `power` simulates the stated transformation step by step, and the problem guarantees every `x` in the range reaches 1, so the loop terminates.

## Complexity

- **Time:** $O(r \cdot L + r \log r)$, where $r = hi - lo + 1$ and $L$ is the largest power in the range - computing powers once, then sorting. Memoization removes repeats.
- **Space:** $O(r)$ for the list and the memo table.

## Edge cases

- `lo = hi`: the list has one element and `k` must be 1, returning `lo`.
- `k = 1` or `k = r`: the first or last element of the ordering.
- Ties: 12 and 13 both have power 9, so 12 comes first by value.
- Powers are not monotone in value (14 has power 17), so the ordering genuinely differs from sorting the numbers.
- The statement guarantees each power fits in a signed 32-bit integer, so the step counter cannot overflow.
