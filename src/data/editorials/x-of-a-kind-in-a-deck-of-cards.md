Cards are dealt into one or more groups of exactly `x > 1` cards, each group containing a single repeated number; decide whether such a partition exists. The naive attempts - checking that every count equals the smallest count, or trying each possible `x` by scanning all counts - are either wrong (counts `[4, 6]` work with `x = 2` even though they differ) or slower than necessary. The constraint that matters is simple: every value's cards must be split into whole groups, so `x` has to divide each frequency simultaneously.

## The key observation

If a partition exists with group size `x`, then for every value with frequency `f`, its cards are covered by `f / x` groups, so `x` divides `f`. Conversely, if `x` divides every frequency, splitting each value's cards into chunks of `x` produces a valid partition. The candidate `x` values are therefore exactly the common divisors of all frequencies, and the largest one is their gcd: the answer is `true` iff `gcd(frequencies) >= 2`.

## Approach

Count the occurrences of each card value - a hash map, or an array indexed by value since values are below `10^4` - then fold the counts with `gcd`. The fold starts from `0` and consumes every count; it yields `1` for a single card or for coprime counts, and at least `2` when some `x` works.

```text
cnt = frequency map of deck
g = 0
for f in cnt.values:
    g = gcd(g, f)
return g >= 2
```

The equivalence above proves both directions: a valid `x` is a common divisor, hence divides the gcd, hence the gcd is at least `x >= 2`; and if the gcd is at least `2` it is itself a valid group size for every value.

## Complexity

- **Time:** `O(n + u log n)` where `u` is the number of distinct values - counting is linear and the gcd chain costs `O(u log n)`; since `u <= n`, this is `O(n log n)` worst case.
- **Space:** `O(u)` for the counts, `O(1)` with the fixed value bound.

## Edge cases

- A single card: one frequency `1`, gcd `1`, `false`.
- All cards equal with count `> 1`: gcd equals the count, `true`.
- Counts `[2, 3]`: gcd `1`, `false`.
- Counts `[4, 6]`: gcd `2`, `true` even though `x = 4` does not work.
- An odd deck length with all counts equal to `3`: `true` with `x = 3`.
- `x` need not be prime - the gcd handles composite sizes.
