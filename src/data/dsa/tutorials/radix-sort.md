# Radix sort

**Radix sort** orders values digit by digit: each pass distributes by one digit
place into ten buckets and collects them in order. With a stable pass per digit
the whole array ends sorted without any direct comparisons.

## Controls

- **Values** — replaces the default bar set. The sort loops to the widest digit
  width in the input, so extra digits get their own passes.

## Operations

- **run radix sort** — one stable bucket pass per digit place, least significant first.

```text
pass units   [170, 90, 802]  by last digit
pass tens    [802, 170, 90]  by tens digit
pass hundreds → sorted
```

## Complexity

| operation | cost |
| --- | --- |
| average | O(d · (n + k)) |
| worst | O(d · (n + k)) |
| space | O(n + b) |

## Applications

Sorting fixed-width keys — phone numbers, dates, fixed-length strings — and
integer arrays where comparisons are more expensive than digit extraction.