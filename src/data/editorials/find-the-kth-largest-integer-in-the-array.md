Each `nums[i]` is a string representing a non-negative integer without leading zeros, up to 100 digits long. Return the `k`-th largest as a string, counting duplicates separately.

The naive traps: converting to numbers - 100-digit values overflow `long` and lose precision as doubles - and sorting the strings lexicographically, which puts `"10"` before `"9"` (`'1' < '9'`) and `"2"` after `"21"`.

## The key observation

Without leading zeros, the number of digits already decides most comparisons: a shorter string is always a smaller number. Only strings of equal length need a digit-by-digit comparison, where plain lexicographic order coincides with numeric order.

## Approach

Define a comparator: if the lengths differ, the shorter is smaller; otherwise compare lexicographically. Sort descending by it and return `nums[k - 1]`. The reference does this in each language's idiom - a custom comparator in Python, `nth_element` in C++ (which only partially orders the array, leaving the `k-1`-th position correct in expected linear time), and a plain array sort in Java.

```text
less(a, b):                      # numeric a < b
    if len(a) != len(b): return len(a) < len(b)
    return a <lex b

sort nums by less, descending
return nums[k - 1]
```

The comparator is a strict total order: lengths compare numerically, and equal-length strings compare lexicographically, which matches numeric order for digit strings. Sorting therefore places the integers in exactly their numeric order, so index `k - 1` is the `k`-th largest; duplicates occupy adjacent positions and are counted distinctly, as required. Because comparison never parses the strings, no overflow or precision loss can occur.

## Complexity

- **Time:** `O(n log n * L)` comparisons, each costing up to `O(L)` with `L <= 100`; `nth_element` gives `O(n * L)` expected.
- **Space:** `O(1)` beyond the input (in-place sort).

## Edge cases

- `k = 1`: the maximum.
- `k = n`: the minimum.
- Duplicates: `["2","2","1"]` with `k = 2` returns `"2"`.
- Different lengths: `"10"` is larger than `"9"`, the opposite of lexicographic order.
- `"0"` entries: length 1, the smallest possible string.
