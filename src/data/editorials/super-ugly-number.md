A super ugly number is a positive integer whose prime factors all come from `primes`, and we need the `n`-th one in increasing order, with `1` counting as the first. Filtering integers by factorization is hopeless at `n = 10^5`. Instead, generate the sequence in order: every super ugly number is a product of an earlier one by some allowed prime, so a min-heap that always yields the smallest unused candidate produces the sequence directly.

## Approach

Push `1` into a min-heap. Repeat `n` times: pop the smallest value `x`; that is the next number in the sequence. Then for each prime `k` in ascending order, push `k * x` when it does not overflow, and stop the loop as soon as `k` divides `x`.

The divisibility stop is what prevents duplicates. A number `y` is generated from `x = y / k` only for primes `k` up to the smallest prime factor of `x`, so `y` has exactly one generator: `k =` its smallest prime factor. Without the break, `6` would be pushed from both `2 * 3` and `3 * 2`. The overflow guard (`x <= MAX / k`) simply drops products that cannot be among the first `n`, since those are guaranteed to fit in a signed 32-bit integer. The Java reference also discards equal values when popping, which makes the count robust even if a duplicate slips in.

```text
q = min-heap containing 1
x = 0
for step in 1 .. n:
    x = pop q
    for k in primes (ascending):
        if x <= MAX / k: push k * x
        if x % k == 0: break
return x
```

The heap invariant is that it contains candidates for the next numbers, and the smallest candidate is the next sequence element because all products are at least the values already popped. Every pushed value is super ugly: it is an earlier super ugly number times an allowed prime. Every super ugly number greater than one is pushed before it is needed, by the unique-generator argument above: if `y = x * k` with `k` its smallest prime factor, then `k` is at most the smallest prime factor of `x`, so the loop from `x` reaches `k` and pushes `y`. Inducting over the pops, the `n`-th pop is exactly the `n`-th super ugly number.

## Complexity

- **Time:** `O(n P log(n P))` worst case - each of `n` pops pushes at most `P = len(primes)` entries into a heap holding up to `O(n P)` items; the divisibility break usually pushes far fewer.
- **Space:** `O(n P)` for the heap.

## Edge cases

- `n = 1`: returns `1` immediately, for any prime list.
- A single prime: the sequence is `1, p, p^2, ...`.
- Large primes: products near the 32-bit limit are guarded against overflow.
- Repeated values in the heap: the break rule avoids generating them; the Java pop loop also filters them.
- `primes` already sorted and unique: the break argument relies on ascending order, which the constraints guarantee.
