Given cards with values `hand[i]`, decide whether they can be partitioned into groups of `groupSize` cards whose values are consecutive. Values go up to $10^9$, so the value range cannot be indexed directly; duplicates are allowed and matter.

A naive greedy in the given order fails: starting a group at an arbitrary card can strand smaller cards that can never be used later. The traps are forgetting the divisibility precondition and ignoring duplicate counts. The right order is sorted, and the right greedy is forced: the smallest remaining card has no smaller partner, so it must start a group.

## Approach

1. If `len(hand)` is not a multiple of `groupSize`, return false immediately.
2. Count the cards with a hash map.
3. Walk the cards in sorted order. For a card `x` with positive count, consume a group `x, x+1, ..., x+groupSize-1`: if any value in that range has count 0, return false; otherwise decrement each count.
4. If every card was consumed, return true.

```text
if len(hand) % groupSize != 0: return false
cnt = Counter(hand)
for x in sorted(hand):
    if cnt[x] > 0:
        for y in x .. x+groupSize-1:
            if cnt[y] == 0: return false
            cnt[y] -= 1
return true
```

The sorted list contains duplicates; once `cnt[x]` drops to 0, the later copies of `x` are skipped.

At the moment `x` is the smallest value with positive count, no remaining card is smaller than `x`, so `x` cannot appear anywhere except as the first card of a group - every group containing it must be `x, x+1, ..., x+groupSize-1`. The greedy choice is therefore forced, not a heuristic. If the range is incomplete, no grouping can exist. If it is complete, consuming it leaves a smaller multiset that must itself be groupable, so correctness follows by induction on the number of remaining cards. The divisibility check rejects sizes that can never partition evenly.

## Complexity

- **Time:** $O(n \log n)$ for sorting, plus $O(n)$ total decrements - each card is consumed once - with $O(1)$ average hash-map operations.
- **Space:** $O(n)$ for the counter and the sorted copy.

## Edge cases

- `groupSize = 1` - every hand works, each card is its own group.
- `[1,2,3,4,5], groupSize = 4` - length 5 is not divisible by 4, false.
- Repeated runs, `[1,1,2,2,3,3], groupSize = 3` - two groups `[1,2,3]`, true.
- A gap after a forced group, `[1,2,3,5], groupSize = 3` - `1,2,3` is consumed and 5 is left, false.
- Huge values - the hash map handles them, with no array of size $10^9$.
- Too many duplicates of one value, `[1,1,1,2,2,2,3,3], groupSize = 4` - the first group needs a 4, false.
