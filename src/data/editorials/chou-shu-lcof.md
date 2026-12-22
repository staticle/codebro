Ugly numbers are positive integers whose only prime factors are 2, 3 and 5 (1 counts as ugly). Return the `n`-th one, for `n <= 1690`. The naive trap is testing each integer in turn by dividing out 2s, 3s and 5s: most numbers fail, and the scan wastes work on every non-ugly candidate.

## The key observation

Every ugly number after 1 is exactly 2, 3 or 5 times a smaller ugly number. So the sequence can be generated from itself: keep a min-heap of candidate products, repeatedly take the smallest, and push its three multiples.

## Approach

The reference uses a min-heap plus a `seen` set:

- Start with `1` in both.
- Repeat `n` times: pop the smallest value - that is the next ugly number in order.
- For each `v` in `{2, 3, 5}`, push `popped * v` if it has not been seen.

The set matters because products collide: 6 arrives as `2*3` and `3*2`, 30 in three ways, and so on.

```text
h = min-heap with 1
seen = {1}
for i in 1..n:
    ans = pop(h)
    for v in [2, 3, 5]:
        nxt = ans * v
        if nxt not in seen:
            seen.add(nxt)
            push(h, nxt)
return ans
```

Invariant: the heap always contains the smallest ugly numbers not yet popped, and every ugly number up to the current frontier is either popped or present in the heap. Base: 1 is the smallest. Step: let `x` be the popped minimum. Any ugly number `y < x` was already popped, or it would have been smaller than `x` in the heap. Every product `x*v` is pushed when `x` is popped unless already present, so closure over the three prime factors is complete. Therefore pop `i` is exactly the `i`-th ugly number, and the sequence is strictly increasing.

## Complexity

- **Time:** `O(n log n)` - `n` pops and at most `3n` pushes, each heap operation logarithmic.
- **Space:** `O(n)` for the heap and the seen set.

## Edge cases

- `n = 1` → 1.
- Collisions (6, 10, 12, 30, ...) are deduplicated by the set.
- The 1690th value (2123366400) still fits in signed 32-bit, but candidates pushed from large pops (times 5) exceed it - use 64-bit products in typed languages.
- The sequence is strictly increasing, so there are no ties to resolve.
