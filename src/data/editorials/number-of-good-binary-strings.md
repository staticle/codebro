Count binary strings whose length lies in `[minLength, maxLength]` and whose every block of `1`s has a length divisible by `oneGroup`, every block of `0`s a length divisible by `zeroGroup`. Enumerating strings is exponential, and a per-string check would be far worse. The reference turns the condition into a one-dimensional DP over lengths.

## The key observation

A block whose length is a multiple of `g` can be cut, uniquely, into consecutive pieces of length exactly `g`. Cutting every block this way turns a good string into a sequence of pieces, each of size `oneGroup` (all `1`s) or `zeroGroup` (all `0`s) - and the string can be rebuilt from that sequence. The correspondence is a bijection: the pieces of a block are all identical and in order, so the cut is unique, and concatenating any piece sequence gives a string whose blocks are unions of same-symbol pieces, hence multiples of the right group size. Even when `oneGroup == zeroGroup`, a piece still records its symbol, so `"10"` and `"01"` come from different sequences.

## Approach

Let `f[i]` be the number of piece sequences with total length `i` - equivalently, the number of good strings of length exactly `i`.

1. Base: `f[0] = 1` (the empty sequence).
2. For `i` from `1` to `maxLength`, a sequence of length `i` ends either in a `1`-piece of size `oneGroup` or a `0`-piece of size `zeroGroup`:
   `f[i] = f[i - oneGroup] + f[i - zeroGroup]`, skipping terms with a negative index.
3. The answer is `sum(f[minLength..maxLength])`, taken modulo $10^9 + 7$.

```text
f = [1, 0, 0, ..., 0]        # length maxLength + 1
for i in 1..maxLength:
    if i - oneGroup >= 0: f[i] += f[i - oneGroup]
    if i - zeroGroup >= 0: f[i] += f[i - zeroGroup]
    f[i] %= MOD
return sum(f[minLength..maxLength]) % MOD
```

The invariant is that `f[i]` counts exactly the piece sequences of total length `i`: each sequence ends with one piece whose type and size identify one of the two predecessor classes, and the two classes are disjoint, so the recurrence neither misses nor double-counts. By the bijection, that is also the number of good strings of length `i`, and summing over the allowed lengths gives the answer.

## Complexity

- **Time:** $O(\text{maxLength})$ - one constant-time transition per length.
- **Space:** $O(\text{maxLength})$ for the DP table.

## Edge cases

- `oneGroup == zeroGroup`: the two terms stay distinct because they append different symbols.
- `oneGroup > maxLength`: only even multiples of `zeroGroup` are reachable, e.g. all-zero strings.
- A group size of `1`: every block is allowed, so all $2^i$ strings of length `i` count - the recurrence produces exactly that.
- `minLength == maxLength`: a single term is summed.
- Lengths below a group size simply accumulate `0` until the first reachable length.
- The empty string is counted in `f[0]` but is never summed, since `minLength >= 1`.
