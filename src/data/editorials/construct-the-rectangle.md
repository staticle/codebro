Given an area up to $10^7$, choose length `L` and width `W` with `L * W = area`, `L >= W`, and `L - W` as small as possible. Checking every pair is unnecessary; the constraint `L >= W` means `W <= sqrt(area)`, and for a fixed product the pair closest together is the one nearest the square root. Two naive directions fail: scanning widths upward from 1 finds the most elongated rectangle first, and returning the first divisor above the square root would give `W > L`.

## Approach

- Start `w = floor(sqrt(area))`.
- Decrement `w` until it divides `area`.
- Return `[area // w, w]`.

Divisors come in pairs `(w, area / w)`, one member at most the square root and one at least it, so restricting `W` to `w <= sqrt(area)` covers every distinct rectangle exactly once. The scan starts at the integer square root and walks down, so the first hit is the largest valid width; the length is then obtained by division rather than searched. `w = 1` always divides, so the loop terminates.

```text
w = floor(sqrt(area))
while area % w != 0:
    w -= 1
return [area // w, w]
```

Every valid pair has `W <= sqrt(area) <= L`, and `W` is a divisor of `area`. For divisors `W <= sqrt(area)`, the length is `area / W`, and the difference `area / W - W` strictly decreases as `W` increases for positive `W`. So the largest divisor not exceeding the square root minimizes the difference. The loop scans downward from `floor(sqrt(area))` and stops at the first divisor, which is exactly that largest one; the returned length is at least the width by construction. As a check, for `area = 122122` the integer square root is 349; none of 349 down to 287 divides the area, and 286 does, giving `[427, 286]`.

## Complexity

- **Time:** `O(sqrt(area))` in the worst case (a prime area walks down to 1), constant work per candidate.
- **Space:** `O(1)` - two integers.

## Edge cases

- `area = 1`: `[1, 1]`.
- Prime area: `[area, 1]`.
- Perfect square: `[sqrt(area), sqrt(area)]`.
- `area = 2`: `[2, 1]`.
- `area = 4`: `[2, 2]`.
- `area = 122122`: `[427, 286]`.
