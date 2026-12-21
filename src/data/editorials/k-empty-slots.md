`bulbs` is a permutation: on day `i` (1-based) the bulb at position `bulbs[i-1]` turns on. Find the earliest day on which two lit bulbs have exactly `k` bulbs between them, all unlit, or `-1`. Simulating and rescanning after every day is $O(n^2)$ with $n \le 2 \cdot 10^4$; the trap is re-checking all pairs when only the newly lit bulb can create a new valid pair.

## The key observation

Bulbs only turn on, so an interval that is "all off between two on bulbs" can never become valid later if it is not valid now - turning bulbs on only destroys such intervals. A pair becomes valid exactly on the day its later bulb turns on. So it suffices, on each day, to look at the newly lit position `x` and its two possible partners at distance `k+1`: `x-k-1` and `x+k+1`.

## Approach

Maintain a Fenwick tree over positions `1..n` with a 1 at every lit bulb, plus a boolean `on` array.

- On day `i`, light `x = bulbs[i-1]`: add 1 at `x`.
- Left partner `y = x-k-1`: if `y >= 1` and `on[y]`, the gap is clear when the number of lit bulbs in `(y, x)` is zero, i.e. `query(x-1) - query(y) == 0`. If so return `i`.
- Right partner `y = x+k+1`: if `y <= n` and `on[y]`, check `query(y-1) - query(x) == 0`; if so return `i`.
- After all days, return `-1`.

```text
bit = Fenwick(n); on = [false] * (n + 1)
for i, x in enumerate(bulbs, start=1):
    bit.add(x, 1); on[x] = true
    y = x - k - 1
    if y >= 1 and on[y] and bit.sum(x - 1) - bit.sum(y) == 0: return i
    y = x + k + 1
    if y <= n and on[y] and bit.sum(y - 1) - bit.sum(x) == 0: return i
return -1
```

The prefix sums count lit bulbs up to a position. Subtracting `sum(y)` from `sum(x-1)` leaves exactly the bulbs strictly between `y` and `x` (the partner `y` is excluded), so the test is zero exactly when all `k` positions between the endpoints are dark. The right-hand check is symmetric. Since day `i` is processed in order and a pair is detected on the day its second endpoint lights, the first return is the minimum day. Conversely, every return witnesses two lit bulbs separated by exactly `k` dark ones.

## Complexity

- **Time:** `O(n log n)` - one Fenwick update and up to four prefix queries per day.
- **Space:** `O(n)` for the tree and the `on` array.

## Edge cases

- `k = 0`: the check reduces to an adjacent lit bulb; the earliest possible day is 2.
- Partners out of range on both sides: nothing to check that day.
- `n = 1`: no pair ever, `-1`.
- `[1,3,2], k = 1`: day 2, the example.
- `[1,2,3], k = 1`: no pair with one dark bulb between, `-1`.
- Positions are 1-indexed while days come from the array index; keep the two apart.
