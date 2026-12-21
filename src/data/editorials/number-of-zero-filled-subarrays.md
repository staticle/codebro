Count subarrays consisting entirely of zeros. `n` reaches `10^5`, so the naive trap - enumerating all `O(n^2)` subarrays and testing each - is too slow; also the answer reaches `n(n+1)/2 = 5,000,050,000` for an all-zero array, which overflows a 32-bit integer, which is why the Java and C++ references return `long`.

## The key observation

Only maximal runs of zeros matter. A run of length `c` contains exactly `c(c+1)/2` zero-filled subarrays - `c` of length 1, `c-1` of length 2, down to one of length `c` - and incrementally, when a zero extends a run to length `c`, exactly `c` new zero-filled subarrays end at that position.

## Approach

- Keep `run`, the length of the zero run ending at the current position, and `ans`.
- On a zero: increment `run`, add it to `ans`.
- On anything else: reset `run` to 0.

```text
ans = 0; run = 0
for x in nums:
    if x == 0:
        run += 1
        ans += run
    else:
        run = 0
return ans
```

Invariant: after each position, `run` is the length of the maximal zero run ending there. Every zero-filled subarray is counted once by its right endpoint - at position `p` they are exactly the suffixes of the run ending at `p`, one of each length `1..run`, which is `run` of them. A non-zero element ends every subarray at that position, so resetting loses nothing. Summing the per-position counts therefore counts each zero-filled subarray exactly once.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- No zeros: `0`.
- All zeros: `n(n+1)/2`, e.g. `[0,0,0]` gives `6` - use 64-bit arithmetic.
- Negative values are simply non-zero: they reset the run.
- `[0]`: `1`.
- Zero runs separated by non-zeros are independent, e.g. `[0,0,2,0]` gives `3 + 1 = 4` and `[1,3,0,0,2,0,0,4]` gives `3 + 3 = 6`.
