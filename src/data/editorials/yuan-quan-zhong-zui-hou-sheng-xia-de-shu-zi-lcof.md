The numbers `0..n-1` stand in a circle and every step deletes the `m`-th remaining number, counting from 0. Return the last survivor. `n` can be `10^5` and `m` up to `10^6`, so both naive simulations are too slow: stepping one number at a time costs `O(nm)`, and deleting from a list costs `O(n)` per removal for `O(n^2)` overall. This is the classic Josephus problem, and the whole job is deriving its recurrence once.

## Approach

Let `f(n)` be the survivor's index when `n` numbers `0..n-1` are arranged and counting starts at 0. For `n = 1` the answer is 0.

For `n > 1`, the first deletion removes index `(m - 1) mod n`, and counting resumes at the next number. Renumber the remaining `n - 1` numbers so that the resumed position becomes 0. In this new numbering the game is exactly the size-`n-1` game, so the survivor is `f(n - 1)`. Mapping a new label `t` back to the original circle gives `(t + m) mod n`, because the new 0 is `m mod n` in the old labels. Hence

`f(n) = (m + f(n - 1)) mod n`.

The reference expresses this recurrence as a recursive function. Since each value depends only on the previous one, the identical computation runs bottom-up with a loop, which avoids a recursion depth of `10^5`:

```text
f = 0
for size = 2 to n:
    f = (m + f) mod size
return f
```

Check the example `n = 5, m = 3`: `f = 0 -> (3+0)%2 = 1 -> (3+1)%3 = 1 -> (3+1)%4 = 0 -> (3+0)%5 = 3`.

Correctness is induction on `n`. The base case is immediate. For the step, the renumbering is a bijection between the remaining circle and the size-`n-1` circle that preserves order and the counting start, so the survivor's new label is `f(n-1)`, and the inverse mapping `(t + m) mod n` gives its original label. `m` may exceed `n`; the modulus handles that by wrapping.

## Complexity

- **Time:** `O(n)` - one modular update per circle size.
- **Space:** `O(1)` for the loop (the recursive reference uses `O(n)` stack).

## Edge cases

- `n = 1`: the loop does not run and the answer is 0.
- `m = 1`: every step deletes the current number, leaving `n - 1`.
- `m` larger than `n`, e.g. `n = 10, m = 17`: the modulus wraps, answer 2.
- `m` a multiple of the current size: the deleted index is the last one, and counting restarts at 0.
- Deep recursion: `n = 10^5` exceeds default recursion limits in some languages; prefer the loop.
