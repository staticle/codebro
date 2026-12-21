A number `pick` in `[1, n]` is hidden and the only oracle is `guess(num)`, which answers whether `num` is too high, too low or exact. Return `pick` while making as few calls as possible; `n` can be $2^{31}-1$, so a linear scan is unacceptable. The naive trap is misreading the API's sign convention: `guess` returns `-1` when the guess is *higher* than the secret and `1` when it is *lower* - the opposite of the "comparator" direction many binary searches assume.

## The key observation

The oracle is monotone in the guess: for every `num < pick` it returns `1`, for `num > pick` it returns `-1`, and for `num == pick` it returns `0`. That is exactly a comparator over a sorted range, so binary search finds `pick` in `O(log n)` calls.

## Approach

- Keep an inclusive window `[l, r] = [1, n]`.
- While `l < r`, take `mid = (l + r) >>> 1` (a logical shift, or `l + (r - l) / 2` - `l + r` can exceed a signed 32-bit int at the bound).
- Call `g = guess(mid)`: if `g <= 0` then `mid >= pick`, so set `r = mid`; if `g == 1` then `mid < pick`, so set `l = mid + 1`.
- Return `l`.

```text
l = 1
r = n
while l < r:
    mid = (l + r) >> 1
    g = guess(mid)
    if g <= 0:
        r = mid
    else:
        l = mid + 1
return l
```

Invariant: `pick` always lies in `[l, r]`. Initially `[1, n]` contains it by the constraints. A guess with `g <= 0` is at or above `pick`, so discarding `(mid, r]` is safe; a guess with `g == 1` is strictly below, so discarding `[l, mid]` is safe. The window shrinks every iteration (`r = mid` with `mid < r`, or `l = mid + 1` with `mid >= l`), so the loop terminates with `l == r`; since `pick` is in `[l, l]`, `l` is the answer. The `g <= 0` branch assigns `r = mid` rather than `mid - 1`, so an exact match is kept, never skipped.

## Complexity

- **Time:** `O(log n)` calls to `guess` - at most 31 for `n <= 2^31 - 1`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: the loop never runs, returns 1.
- `pick = n` or `pick = 1`: a boundary is only discarded once a guess proves it impossible.
- `n = 2^31 - 1`: `l + r` overflows a signed 32-bit int near the top; use `>>> 1` in JS/TS, or a wider type / `l + (r - l) / 2` elsewhere.
- `pick == mid`: `guess` returns 0, `r = mid`, and the search keeps converging to it.
