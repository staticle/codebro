Count index pairs `i < j` whose durations sum to a multiple of 60. With up to `6 * 10^4` songs, comparing all pairs is `O(n^2)` - too slow. The observation that collapses the problem: divisibility by 60 depends only on the remainder of each duration modulo 60, and for a remainder `r` the only compatible partner remainder is `(60 - r) % 60`. There are just 60 possible remainders.

## Approach

Keep a frequency array of 60 counters and scan the songs in order:

1. Reduce the duration: `r = x % 60`.
2. The number of earlier songs that pair with this one is `cnt[(60 - r) % 60]`; add it to the answer.
3. Increment `cnt[r]`.

The `% 60` inside the partner computation handles the two self-paired remainders: `r = 0` pairs with `0`, and `r = 30` pairs with `30`.

```text
numPairsDivisibleBy60(time):
    cnt = [0] * 60
    ans = 0
    for x in time:
        r = x % 60
        ans += cnt[(60 - r) % 60]
        cnt[r] += 1
    return ans
```

Correctness: when the scan reaches index `j`, `cnt[y]` is exactly the number of indices `i < j` with remainder `y`. The pair `(i, j)` is counted at that moment iff `(time[i] + time[j]) % 60 == 0`, which holds iff the remainders are complementary, and it is counted exactly once because only the later index triggers it. Summing over all `j` gives the total.

## Complexity

- **Time:** `O(n)` - one modulo, one lookup and one increment per song.
- **Space:** `O(60)` = `O(1)` - the counter array is a fixed size.

## Edge cases

- A single song: answer `0`.
- Durations that are already multiples of 60: they pair with each other, handled by `(60 - 0) % 60 = 0`.
- Durations congruent to 30: the same mechanism.
- All durations equal: the answer is `n * (n - 1) / 2` if the doubled remainder is 0 mod 60, otherwise 0.
- The answer can be as large as `O(n^2)` pairs, so use a 64-bit accumulator where `int` is 32-bit.
