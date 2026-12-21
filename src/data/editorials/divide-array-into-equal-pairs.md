Given an integer array of even length, decide whether it can be split into pairs of equal values. With up to 1000 elements and values between 1 and 500, this is a counting question, not a search one. The naive traps are greedy matching without a multiset, and mistaking a weak necessary condition for a sufficient one - for example, an even length, or XOR of all elements equal to 0 (the array `[1, 2, 3]` has XOR 0 but cannot be paired), does not imply the pairs exist.

## The key observation

A valid division exists exactly when every distinct value occurs an even number of times. Each pair contains two equal values, so occurrences of a value are consumed two at a time - odd is impossible. Conversely, if every count is even, pair up occurrences of the same value arbitrarily and every element is used.

## Approach

- Count occurrences of each value.
- Return whether all counts are even.

```text
cnt = frequency map of nums
for v in cnt.values():
    if v % 2 != 0:
        return false
return true
```

If some value has an odd count, one occurrence of it can never be paired: its partner would have to be an equal value, and all other occurrences are already consumed two per pair. This leaves at least one element unpaired, so no division exists. If all counts are even, taking the occurrences of each value in twos produces exactly `n` equal pairs covering every element. The length being `2 * n` is therefore not enough on its own - the per-value parity is the exact criterion. A set-based variant toggles each value on every occurrence and checks the set is empty at the end, which is the same parity test written differently; sorting and checking adjacent equal values also works but costs `O(n log n)`.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over at most `n` distinct values.
- **Space:** `O(n)` for the frequency map; since values are at most 500, a fixed-size array gives `O(1)` auxiliary space.

## Edge cases

- `[1, 1]`: one value with count 2, returns `true`.
- `[1, 2]`: two odd counts, returns `false`.
- `[2, 2, 2, 2]`: count 4 is even, returns `true`.
- `[1, 2, 3, 4]`: four odd counts, returns `false` - even length alone is not enough.
- Repeated values mixed with singletons: a single odd count is enough to return `false`.
- Values at the bounds 1 and 500 are handled like any other.
