Find the shortest non-empty subarray whose bitwise OR is at least `k`, or `-1` if none exists. Here `nums.length <= 50`, values are at most `50` and `k < 64`, so even enumerating every subarray and rebuilding its OR from scratch is tolerable; the reference still uses the linear sliding window, which is the version that scales. The naive trap is assuming the window's OR can be updated by simply "undoing" the left element - OR has no inverse.

## The key observation

OR only gains bits as a window grows, so it is monotone: if the OR of `[i..j]` is below `k`, every subarray inside it is below `k` too. For a fixed right end, validity is therefore monotone in the left end - once a start is valid, every smaller start is valid as well - which is exactly what a two-pointer window needs. The only missing piece is removing an element from the left, and that is solved by counting, for each bit, how many window elements still have it set.

## Approach

Keep a window `[i..j]`, its OR `s`, and `cnt[h]`, the number of window elements with bit `h` set. When `j` enters, OR it into `s` and increment the counts of its set bits. While `s >= k` and the window is non-empty, record `j - i + 1`, then remove `nums[i]`: decrement each of its set bits, and when a count hits zero clear that bit from `s` with `s ^= 1 << h`. This is the reference's `for` over all 32 bit positions; only bits actually present matter.

```text
cnt[0..31] = 0
s = 0, i = 0, ans = n + 1
for j = 0 to n - 1:
    s |= nums[j]
    for h in set bits of nums[j]: cnt[h] += 1
    while s >= k and i <= j:
        ans = min(ans, j - i + 1)
        for h in set bits of nums[i]:
            cnt[h] -= 1
            if cnt[h] == 0: s ^= 1 << h
        i += 1
return ans > n ? -1 : ans
```

The invariant is that `s` is the OR of `nums[i..j]` and `cnt[h]` is the number of elements of that window with bit `h`. A bit leaves `s` only when its last occurrence leaves the window, so the invariant holds after every removal. When the window is emptied, `s = 0`, and for `k = 0` the `i <= j` guard stops the loop from spinning on an empty window. For each `j`, the loop measures every window ending at `j` that starts at or after the current `i`; if an optimal window starts earlier, `i` could only have passed it after recording a window at least as short, so the minimum over measured windows is optimal.

## Complexity

- **Time:** `O(32n)` - each element enters once and leaves once, and each move touches at most 32 bits; with the bit width constant this is `O(n)`.
- **Space:** `O(1)` - the 32 counters and a few scalars.

## Edge cases

- `k = 0`: every non-empty window qualifies, so the answer is `1` (and `n >= 1`).
- All zeros with `k > 0`: the OR never reaches `k`, so `-1`.
- A single element already `>= k`: length `1` is recorded immediately.
- Sentinel `n + 1`: distinguishes "never found" from any real length.
- Elements fit in 6 bits here, but scanning all 32 positions is harmless and keeps the code general.
