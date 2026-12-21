ANDing every number in `[left, right]` is easy to state and expensive to do literally: the range can span billions of values. The key is to stop thinking about the numbers individually and look at which bits can survive. A bit survives the AND only if it is `1` in every number of the range.

## The key observation

Let `k` be the highest bit where `left` and `right` differ. Above `k` the two endpoints agree, and since the range is contiguous every number shares that prefix - those bits stay. At bit `k`, `left` has `0` and `right` has `1`, so the range crosses a boundary where that bit flips: some number has it `0`, killing it in the AND. Lower bits cycle even more often, so each of them is `0` somewhere in the range as well. The answer is exactly the common binary prefix of `left` and `right`, with all lower bits zero.

## Approach

The reference walks `right` down to that prefix: while `left < right`, clear the lowest set bit of `right` with `right &= right - 1`, then return `right`. Clearing proceeds from the bottom up. Until the highest differing bit is cleared, `right` still has that bit set while `left` does not, so `right > left`. Clearing it leaves precisely the shared prefix, which is `<= left`, and the loop stops.

```text
while left < right:
    right = right & (right - 1)
return right
```

Why the loop lands on the prefix: the set bits of `right` below its highest differing bit are removed one at a time, lowest first, because `right & (right - 1)` always clears the lowest set bit. Once the highest differing bit is the lowest remaining one, it is cleared too, and no bit below it survives. Bits above it are never touched, since `right` and `left` agree there and clearing never affects a higher bit than the one removed. The returned value is the common prefix with zeros below, which matches the AND of the whole range.

## Complexity

- **Time:** `O(log right)` - at most one iteration per set bit cleared, at most 32 for 32-bit inputs.
- **Space:** `O(1)`.

## Edge cases

- `left == right`: the loop is skipped and the single number is returned.
- `left = 0`: the prefix is empty, so `0` is returned immediately.
- A range crossing a power of two, such as `[7, 8]`: no common prefix bits remain, result `0`.
- `[5, 7]`: common prefix `100`, result `4`.
