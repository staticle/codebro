On a circular route of $n$ stations, station $i$ provides `gas[i]` fuel and reaching the next station costs `cost[i]`. Return a starting index that lets a car with an empty tank complete the lap, or `-1` if none exists; the test data guarantees the answer is unique when it exists.

The naive solution tries every start and simulates the lap: $O(n^2)$, too slow for $n = 10^5$. A tempting shortcut is "return the index after the minimum prefix sum", but the reference takes a different, equally linear route: it grows a candidate window backwards from the end of the array, absorbing stations until the window covers the circle.

## The key observation

Write `d[i] = gas[i] - cost[i]`. A window of consecutive stations (an arc on the circle) with total balance `s` says something about its own start: starting at the window's first station, the tank at the end of the window is exactly `s`. So while `s < 0`, the current candidate start cannot work, and the start must lie before the window. Pulling in the station just before it moves the candidate start backward.

## Approach

The reference keeps `i` (window start, moving backward), `j` (window end, moving forward), the number of absorbed stations, and the balance `s`:

1. Absorb station `j`: `s += gas[j] - cost[j]`, advance `j`, increment the count.
2. While `s < 0` and fewer than `n` stations are absorbed, prepend station `i-1`: decrement `i`, add its balance, increment the count.
3. Once all `n` stations are absorbed, `s` is the total balance of the circle: return `-1` if it is negative, otherwise `i`.

```text
i = j = n - 1, count = 0, s = 0
while count < n:
    s += gas[j] - cost[j]
    count += 1
    j = (j + 1) % n
    while s < 0 and count < n:
        i = (i - 1 + n) % n
        s += gas[i] - cost[i]
        count += 1
return -1 if s < 0 else i
```

The invariant is that before each forward extension, every prefix of the window read from `i` has a nonnegative tank. Initially the window is empty. Appending a station can only make the final prefix negative. Prepending shifts every existing prefix by the same amount and adds one new prefix; while the total stays negative, the total is the smallest prefix, so as soon as the total becomes nonnegative, every prefix is nonnegative too. The inner loop runs exactly until that happens, restoring the invariant. When the window covers all `n` stations, the invariant says a car starting at `i` never runs dry anywhere on the lap. A negative total means the car cannot net-complete the circle from any start, so `-1` is correct.

## Complexity

- **Time:** $O(n)$ - every station is absorbed exactly once, either from the front or from the back, and pointers wrap modulo `n`.
- **Space:** $O(1)$ - four scalars.

## Edge cases

- `n = 1`: the single station is absorbed; returns `0` when `gas[0] >= cost[0]`, else `-1`.
- Total balance exactly $0$: the unique valid start completes with zero slack and is returned.
- Total balance negative: no start exists, returns `-1`.
- Answer at index `0`: `i` wraps around to `0` before being returned.
- A station with `gas[i] < cost[i]` is fine as a start only if later stations repay it - the window mechanism accounts for that by extending backward until the balance is nonnegative.
