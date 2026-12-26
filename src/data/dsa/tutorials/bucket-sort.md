# Bucket sort

**Bucket sort** scatters values into a fixed number of buckets by value range,
sorts each bucket independently, then concatenates the buckets in order. It
shines when inputs are uniformly spread over the range.

## Controls

- **Values** — replaces the default bar set. Buckets are a fixed five with a
  scale of 10, so values at or past 50 all land in the last bucket.

## Operations

- **run bucket sort** — scatter into buckets, sort each bucket, gather in order.

```text
values [42, 7, 19]   bucket = floor(v / 10)
b0 [7]  b1 [19]  b4 [42]   → gather
```

## Complexity

| operation | cost |
| --- | --- |
| average | O(n + k) |
| worst | O(n²) |

## Applications

Uniformly distributed floats or bounded integers, and as the outer loop of
radix sort where each digit pass is a bucket pass.