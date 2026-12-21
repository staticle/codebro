Given `changed`, which was produced by taking an array `original`, appending twice the value of every element and shuffling, recover `original` in any order, or return `[]` if no such array exists. Lengths reach `10^5` and values reach `10^5`. The naive trap is greedy pairing without sorting: an element can be either an original or a double, and an arbitrary pairing may consume a value that was needed as the double of a smaller element. Sorting removes the ambiguity, because the smallest remaining element has no possible half.

## Approach

1. Sort `changed` and count frequencies.
2. Scan in sorted order. Skip `x` when `cnt[x] == 0` - it was already consumed as a double.
3. Otherwise `x` must be an original: decrement `cnt[x]`, require `cnt[2 * x] > 0` (else return `[]`), decrement `cnt[2 * x]`, and append `x`.

```text
sort changed
cnt = frequencies of changed
ans = []
for x in changed:
    if cnt[x] == 0:
        continue
    cnt[x] -= 1
    if cnt[2 * x] <= 0:
        return []
    cnt[2 * x] -= 1
    ans.append(x)
return ans
```

During the scan, every value smaller than `x` has count 0, so nothing remaining can double to `x`: it must be an original, and its double `2x` must be present. Pairing them is therefore forced, and greedily doing so never destroys a valid solution. If `2x` is missing, no arrangement can work, so `[]` is correct. When the scan finishes without that failure, every element was consumed exactly once - either as an original or as its double - so `ans` has half the length and doubles back to `changed` as a multiset.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the scan, with `O(1)` expected map operations.
- **Space:** `O(n)` for the frequency map and the answer.

## Edge cases

- Odd length: some element is left without a partner, so the scan returns `[]` (e.g. `[1]`).
- Zeros: `2 * 0 = 0`, so zeros pair with each other - `[0,0]` gives `[0]`, and an odd number of zeros fails.
- Duplicates: `[2,2,4,4]` gives `[2,2]`.
- `[6,3,0,1]`: sorted `[0,1,3,6]`, the lone 0 has no second 0, so `[]`.
- An element already used as a double is skipped, so it is never counted twice.
- `2 * x` beyond the value range simply has count 0 and fails cleanly.
- All values equal and nonzero: only an even count succeeds, pairing each with double the value, which must also be present.
