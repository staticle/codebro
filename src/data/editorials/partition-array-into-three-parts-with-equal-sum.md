Split the array into three non-empty contiguous parts with equal sums. The values can be negative, which breaks the usual "prefix sum only grows" intuition: a prefix can equal the target, overshoot, and come back. That is the naive trap - a monotone two-pointer walk over prefix sums is not valid here. What survives is a much simpler fact: if the total is `S`, each part must sum to `S / 3`.

## Approach

1. Compute `S`. If `S % 3 != 0`, return `false`.
2. Let `target = S / 3`. Scan left to right accumulating `t += arr[i]`.
3. Whenever `t == target`, count a part and reset `t = 0`.
4. Return `cnt >= 3`.

Each counted segment is non-empty (the check happens after adding at least one element), and segments are consecutive. If three segments are found, the first two cuts give the desired `i + 1 < j`, and the third part - the remainder - sums to `S - 2 * target = target`.

```text
canThreePartsEqualSum(arr):
    S = sum(arr)
    if S % 3 != 0: return false
    target = S / 3
    cnt = 0
    t = 0
    for x in arr:
        t += x
        if t == target:
            cnt += 1
            t = 0
    return cnt >= 3
```

Correctness: cutting as soon as a segment reaches `target` is safe. Suppose a valid partition exists, with cuts after indices `i` and `j` (`i + 1 < j`). The greedy first cut is at the earliest index `i'` whose prefix sums to `target`, so `i' <= i`. From `i'` the sum up to `j - 1` is still `target`, so the greedy second cut `j'` satisfies `j' <= j - 1`. After two greedy cuts the remaining suffix sums to `target` and is non-empty, so the scan eventually counts a third segment. Thus a valid partition implies `cnt >= 3`, and the converse was argued above.

## Complexity

- **Time:** `O(n)` - one sum plus one scan.
- **Space:** `O(1)` - two accumulators.

## Edge cases

- Total not divisible by 3: immediate `false` (a negative remainder is still nonzero).
- All zeros: every prefix hits `target = 0`, `cnt` equals `n`, answer `true`.
- Negative values: handled, since only exact sums matter.
- Exactly three elements: each part is one element.
- `target = 0` with mixed signs: cuts may happen at several places; the count handles it.
- Fewer than three hits: `false` even when the total is divisible by 3.
