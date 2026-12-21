Given a sorted array, return the `k` values closest to `x`, sorted ascending, where a tie in distance is broken toward the smaller value. Sortedness is the constraint that matters: the answer is always a contiguous window, so it can in principle be found without touching every element. The naive traps are binary-searching for `x` and then expanding greedily, which is easy to get subtly wrong on duplicates and exact ties, or expanding from the insertion point while ignoring the `a < b` rule. The reference solution sidesteps all of that by writing the statement's ordering down directly as a comparator.

## Approach

- Sort `arr` with the comparator `(|a - x|, a)` - distance first, value second.
- Take the first `k` elements.
- Sort those `k` elements ascending and return them.

```text
sort arr by (abs(v - x), v)
ans = arr[0 .. k-1]
sort ans ascending
return ans
```

The comparator is a total order that is exactly the problem's closeness relation, extended with the tie-break by value: `a` precedes `b` iff `a` is closer, or equally close and smaller. The `k` closest integers with the required tie-break are therefore precisely the first `k` elements in this order - if an element just outside the prefix tied with one inside, the smaller value is the one that got in. Re-sorting the selected window ascending is needed because the comparator orders by distance to `x`, not by value, while the problem asks for the answer in ascending order.

## Complexity

- **Time:** `O(n log n)` for the comparator sort plus `O(k log k)` for the output sort.
- **Space:** `O(k)` for the output; the sorts themselves are in place apart from `O(log n)` stack.

Because `arr` is already sorted, the same window can be located with a binary search on its left boundary in `O(log n + k)`; the reference trades that for a much shorter, obviously correct comparator, and `n <= 10^4` makes the extra log factor irrelevant.

## Edge cases

- `k == arr.length`: the whole array comes back sorted.
- `x` smaller than every element: the first `k`.
- `x` larger than every element: the last `k`.
- Duplicates: kept as separate elements; the window includes as many copies as needed.
- Exact tie, e.g. `arr = [1, 3], k = 1, x = 2`: equal distances, so `1` wins by the smaller-value rule.
- Negative values: `abs` handles them, and the input order is not relied upon after the sort.
- The reference sorts `arr` in place, so a caller that still needs the original order must pass a copy.
