Same zigzag counting problem as Part I - arrays of length `n` over `[l, r]`, no equal neighbors, no three consecutive values monotone - but now `n <= 10^9` while the value range has only `m = r - l + 1 <= 75` values. The `O(n * m)` sweep of Part I is hopeless at `n = 10^9`. The transition from one position to the next is linear and identical at every step, so the whole DP is one matrix power. The trap is building the transition over values alone: a value by itself does not say whether the next move must be up or down, so direction has to be part of the state.

## Approach

- Use `2m` states: `up_v` and `down_v`, meaning "current last value is `v` and the last comparison went up / down".
- One step maps `down_v -> up_x` for every `x > v`, and `up_v -> down_x` for every `x < v`. Encode this as a `2m x 2m` zero/one matrix `T` with `T[down_v][up_x] = 1` when `v < x`, and `T[up_v][down_x] = 1` when `x < v`.
- Length-1 arrays contribute `1` to every state, so the starting vector is all ones.
- Apply `T^(n - 1)` to that vector by binary exponentiation, skipping zero entries during multiplication, and sum the result modulo `10^9 + 7`.

```text
m = r - l + 1; size = 2m
T = zero matrix
for x in 0 .. m - 1:
    for y in 0 .. x - 1:   T[y][m + x] = 1       # down at y -> up ending at x > y
    for y in x + 1 .. m - 1: T[m + y][x] = 1     # up at y -> down ending at x < y
P = identity matrix
e = n - 1
while e > 0:
    if e is odd: P = P * T
    T = T * T
    e = e // 2
vec = P * ones(size)
return sum(vec) mod 1e9 + 7
```

The invariant is that an entry of `T^e` counts walks of length `e` in the state graph, and a walk is precisely a valid zigzag prefix: each edge moves to a strictly larger or smaller value and flips direction, which is exactly "adjacent unequal" plus "no three in a row monotone". Since the per-step transition is the same matrix everywhere, `T^(n - 1)` applied to the all-ones vector gives the number of length-`n` arrays ending in each state, and summing counts them all. Matrix multiplication is associative, so binary exponentiation computes the same product as `n - 1` literal steps.

## Complexity

- **Time:** `O(m^3 log n)` for the exponentiation, with `m <= 75`.
- **Space:** `O(m^2)` for the matrices.

## Edge cases

- `n = 3` reduces to a single matrix-vector application after one squaring; the loop still runs.
- `m = 2` gives a `4 x 4` matrix and the answer `2` for every `n >= 3`.
- The exponent `n - 1` reaches `10^9 - 1`, so use a 64-bit loop counter in fixed-width languages.
- Every product entry must be reduced modulo `10^9 + 7` inside the triple loop to avoid overflow.