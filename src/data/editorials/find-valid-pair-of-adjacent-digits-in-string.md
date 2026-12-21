Scan `s` left to right and return the first adjacent pair whose digits differ and each occur in `s` exactly as many times as their numeric value; return `""` if there is none. The string is short (`n <= 100`), but the frequency condition is easy to get subtly wrong: it is about the whole string, not the pair, the prefix or the subarray. The naive trap is re-counting occurrences per pair - O(n^2) - or testing only the first digit of the pair.

## Approach

Count each digit once, then walk the adjacent pairs in order and test both digits against the counts, returning as soon as a pair passes.

```text
cnt = [0] * 10
for ch in s: cnt[int(ch)] += 1
for (x, y) in adjacent pairs of digits of s:
    if x != y and cnt[x] == x and cnt[y] == y: return str(x) + str(y)
return ""
```

The precomputed `cnt[d]` is the total number of occurrences of digit `d` in `s`, so the predicate is literally the definition of a valid pair, applied to both digits. The scan visits pairs in left-to-right order and returns immediately, so the returned pair is the first valid one; reaching the end means none exists and `""` is correct.

## Complexity

- **Time:** `O(n)` - one counting pass and one pair pass.
- **Space:** `O(1)` - ten counters.

## Edge cases

- `"22"`: equal digits are never valid, so the answer is `""`.
- `"221"`: counts are 2 -> 2 and 1 -> 1, so `(2,1)` is valid: `"21"`.
- `"2523533"`: `(2,5)` fails because 5 appears twice, `(2,3)` succeeds because 2 appears twice and 3 three times.
- Three 2s somewhere: `cnt[2] = 3 != 2`, so no pair containing 2 is ever valid.
- Digits not present have count 0; the constraints keep `'0'` out of `s`, so a trivially matching count can never be used.
