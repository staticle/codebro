From `(1, 1)`, move to `(x, y-x)`, `(x-y, y)`, `(2x, y)` or `(x, 2y)`; decide whether `(targetX, targetY)` is reachable. Coordinates go up to `10^9`, so searching the grid is hopeless - the moves have a number-theoretic invariant that decides everything.

## The key observation

Look at `g = gcd(x, y)`. Subtraction leaves it unchanged: `gcd(x, y - x) = gcd(x, y)`. Doubling can only keep it or double it: writing `x = g x'` and `y = g y'`, `gcd(2x, y) = g * gcd(2x', y')`, which is `g` or `2g`. Starting from `gcd(1, 1) = 1 = 2^0`, every reachable point has a power of two as its gcd.

Conversely, if `gcd(X, Y) = 2^t`, reverse the moves: halve an even coordinate, and when both are odd subtract the smaller from the larger. These steps keep both coordinates positive, keep the gcd a power of two, and strictly decrease the sum, so the process terminates; the only pair it can terminate at is `(1, 1)` (both odd with gcd `2^t` forces `t = 0` once they are equal, and equal even coordinates keep halving). Hence reachability is exactly "the gcd is a power of two".

## Approach

The reference computes `g = gcd(targetX, targetY)` and tests `g & (g - 1) == 0`, the standard bit trick for powers of two: a power of two has exactly one set bit, and clearing it gives zero. Since `g >= 1`, the zero case cannot occur.

```text
g = gcd(targetX, targetY)
return (g & (g - 1)) == 0
```

Every reachable point has gcd `2^t` by the invariant above, so a gcd that is not a power of two is a definitive `false`. For the other direction, the reverse process from any `(X, Y)` with power-of-two gcd never gets stuck before `(1, 1)`: an even coordinate can be halved, and with both coordinates odd and unequal the subtraction makes one of them even while preserving the gcd; the sum strictly decreases at every step, so termination is guaranteed and it can only end at `(1, 1)`. Reading that process backwards gives a legal forward sequence, so the test is also sufficient.

## Complexity

- **Time:** `O(log min(targetX, targetY))` for the Euclidean gcd.
- **Space:** `O(1)` - the recursive gcd in the reference uses `O(log)` stack frames.

## Edge cases

- `(1, 1)`: `g = 1 = 2^0`, returns `true` with zero moves.
- Both coordinates equal and odd, e.g. `(3, 3)`: gcd 3, not a power of two - a subtraction leaves a zero coordinate, so it is unreachable.
- `(2, 2)`: gcd 2, reachable by doubling.
- One coordinate 1, e.g. `(1, 7)`: gcd 1, always reachable.
- `(6, 9)`: gcd 3, returns `false`.
- `(4, 7)`: gcd 1, returns `true`.
- Large targets: `g <= 10^9` fits in 32 bits and `g - 1` never underflows because `g >= 1`.
