Cars on an infinite road move left (`L`), right (`R`) or stay (`S`) at the same speed. Opposite-direction collisions add 2, a moving car hitting a stationary one adds 1, and colliding cars stop forever. With $n \le 10^5$ the naive traps are event simulation with positions (unbounded road, ties, stopping piles) and counting pairs: after a collision the cars stop, so a stopped car can be hit again without moving, and simply counting `R...L` pairs overcounts.

## The key observation

Cars at the far left moving left can never meet anything - every other car is to their right, and same-speed left movers never catch up - so a leading block of `L`s never collides. Symmetrically a trailing block of `R`s never collides. Strip both blocks. In what remains the first car is `R` or `S` and the last is `L` or `S`. Every remaining moving car collides exactly once: an `R` has a non-`R` somewhere to its right (the last car is not `R`), and the rightmost `R` of its block must eventually meet it; the mirror argument holds for `L`. Each collision consumes exactly one moving car - 2 for an `R`/`L` pair, 1 for a moving car against a stopped one. So the answer is just the number of non-`S` cars in the stripped string.

## Approach

Trim leading `L`s and trailing `R`s, then count everything that is not `S`.

```text
start = 0; end = n - 1
while start <= end and directions[start] == 'L': start += 1
while end >= start and directions[end] == 'R': end -= 1
ans = 0
for i in start .. end:
    if directions[i] != 'S': ans += 1
return ans
```

Why exactly one collision per moving car: cars stop after their first collision, so a moving car that has not collided yet keeps moving in its direction until it meets the nearest car or stopped pile ahead of it; the stripped string guarantees such an obstacle exists in front of every `R` and every `L`. A collision between an `R` and an `L` counts 2 and stops exactly those two; a moving car hitting a stationary or already-stopped car counts 1 and stops the mover. Either way the contribution equals the number of moving cars involved, and no moving car is involved twice. Stationary cars add nothing themselves. Summing over all moving cars in the stripped region gives `len(s) - count('S')`, while stripped cars escape forever in the direction they move.

## Complexity

- **Time:** $O(n)$ - one pass to trim and count.
- **Space:** $O(1)$ beyond the input (two index bounds).

## Edge cases

- `"LLRR"`: everything is stripped, answer 0.
- `"S"`: no moving cars, answer 0.
- `"RL"`: no trimming, two moving cars, answer 2.
- `"LSR"`: `L` escapes left, `R` escapes right, `S` is never hit, answer 0.
- `"RRS"`: both `R`s pile into the stationary car, answer 2.
- `"RLRSLL"`: no trimming, five non-`S` cars, matching the example's 5.
- A stopped pile: every later car adds exactly 1.
