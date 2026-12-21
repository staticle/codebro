You are given `nums` and may repeatedly remove two equal integers, forming a pair. Return `[pairs formed, leftovers]` after pairing as much as possible. With `n <= 100` and values in `0..100`, the naive trap is simulating removals or worrying about which copies are paired together - the outcome depends only on how many times each value occurs, not on the order of operations.

## Approach

- Count the occurrences of every value in a frequency array of size 101.
- A value occurring `c` times contributes exactly `c // 2` pairs.
- Sum the contributions; leftovers are `n - 2 * pairs`, since every formed pair removes two elements.

```text
cnt = frequencies of nums
pairs = 0
for c in cnt:
    pairs += c // 2
return [pairs, len(nums) - 2 * pairs]
```

For a fixed value with `c` copies, the pairs are disjoint groups of two, so at most `c // 2` can ever be formed; and `c // 2` are always formable by pairing the copies up greedily. Different values never compete for partners, so the per-value maxima add up and the leftover count is forced - exactly one copy remains for each odd count and none for even counts.

A quick example: `[1,3,2,1,3,2,2]` has counts `2, 2, 3`, giving `1 + 1 + 1 = 3` pairs and one leftover, so the answer is `[3, 1]`. No pairing strategy can do better, because each pair consumes two copies of one value and three pairs is the sum of the floors.

## Complexity

- **Time:** `O(n)` - one counting pass and a pass over the at most 101 buckets.
- **Space:** `O(1)` with the fixed 101-slot array (or `O(V)` for `V` distinct values).

## Edge cases

- `nums = [0]`: no pair, one leftover → `[0, 1]`.
- All values distinct: `[0, n]`.
- `nums = [1,1]`: `[1, 0]`.
- Odd counts leave exactly one copy each; even counts leave nothing.
- Values are bounded by 100, so a fixed-size counter covers every input.
