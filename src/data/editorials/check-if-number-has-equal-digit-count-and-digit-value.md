`num` is a digit string of length at most 10, and for every index `i` the digit `i` must occur exactly `num[i]` times. The input is tiny, so the only real risk is representation: comparing the character `'2'` with the count `2` instead of converting, or reading counts for indices that do not exist. Note also that the condition talks about digit `i`, not digit `num[i]` - the index is the digit being counted. A useful sanity check is that the digits of `num` must sum to `n`, since together they claim to describe the $n$ occurrences that make up the string.

## Approach

1. Count occurrences of each digit 0-9 in one pass.
2. For each index `i` from 0 to `n-1`, compare `cnt[i]` with the numeric value of `num[i]`.
3. Return false at the first mismatch; true if all match.

The count array needs only ten slots, and the loop only reads `cnt[i]` for `i < n <= 10`, so no bounds issue arises.

```text
cnt = [0] * 10
for c in num:
    cnt[c - '0'] += 1
for i in 0 .. len(num) - 1:
    if cnt[i] != num[i] - '0':
        return false
return true
```

Correctness: `cnt[d]` is the exact number of occurrences of digit `d`. The required property is the conjunction over all `i` of `cnt[i] == value(num[i])`; the loop tests every `i` and returns false only when a test fails, so true is returned exactly when all of them hold. Digits `d >= n` are never required to appear, and they are naturally excluded because only indices below `n` are tested.

## Complexity

- **Time:** `O(n)` - one pass to count, one to check.
- **Space:** `O(1)` - ten counters.

## Edge cases

- `"1210"`: 0 appears once, 1 twice, 2 once, 3 zero times - true.
- `"030"`: digit 0 appears twice but `num[0]` says 0; digit 1 appears zero times but `num[1]` says 3 - false.
- `"0"`: digit 0 occurs once but `num[0]` claims 0 - false.
- A digit larger than any index: `"99"` fails because digit 0 occurs zero times while `num[0] = 9`.
- Leading zeros are ordinary digits; nothing is ever parsed as a number.
