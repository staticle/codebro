# Counting sort

**Counting sort** never compares keys: it counts occurrences of each value in a
range, then uses prefix sums over those counts to place every value into its
final position. It is stable and linear when the key range is small.

## Controls

- **Values** — replaces the default bar set. The count array is sized to the
  largest value, so the offset stays positive for any input.

## Operations

- **run counting sort** — count each value, prefix-sum the counts, scatter into the output.

```text
values [2, 5, 2]   counts[2]=2, counts[5]=1
prefix               → output slots for 2: 0,1; for 5: 2
```

## Complexity

| operation | cost |
| --- | --- |
| average | O(n + k) |
| worst | O(n + k) |
| space | O(k) |

## Applications

Sorting small-range integer keys (letters, digit characters, ages) and as the
stable sub-pass inside bucket and radix sorts.