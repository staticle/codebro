Return the `k`-th factor of `n` when its factors are listed in ascending order, or `-1` if there are fewer than `k` of them. With `n <= 1000` the whole factor list is tiny, and the naive trap is producing the factors in the wrong order - for instance by testing divisors and appending `i` and `n / i` together, which yields an unsorted list like `[1, 12, 2, 6, 3, 4]` for `12`. A second trap is building the full list when a counter suffices.

## Approach

- Scan `i` from `1` to `n`.
- Whenever `i` divides `n`, decrement `k`; if it reaches `0`, return `i`.
- If the scan ends first, return `-1`.

```text
for i in 1 .. n:
    if n % i == 0:
        k -= 1
        if k == 0:
            return i
return -1
```

Divisors encountered while scanning upward appear in ascending order, so the decrements of `k` happen exactly at the 1st, 2nd, 3rd, ... factor. The loop invariant is: before examining `i`, `k` equals the original rank minus the number of factors already seen below `i`. Hence the moment `k` hits zero, `i` is the requested factor; if the loop finishes with `k > 0`, the count of factors was smaller than the rank, which is exactly the `-1` case.

## Complexity

- **Time:** `O(n)` - every candidate is tested once, and `n <= 1000`. The follow-up's `O(sqrt(n))` variant collects divisors `d <= sqrt(n)` together with their mirrors `n / d`, then counts the small ones to decide which half holds the rank; it is a nice optimization but buys nothing at this bound.
- **Space:** `O(1)` - only the counter.

## Edge cases

- `k = 1`: returns `1`, always a factor.
- `k` equals the number of factors: returns `n`.
- `k` larger than the number of factors: `-1`.
- `n = 1`: only factor `1`, so `k = 1` gives `1` and anything else `-1`.
- Perfect squares: `sqrt(n)` is a factor counted once, not twice.
