You may attack an unmarked enemy you can afford (gain 1 point, lose its energy) or, while holding at least one point, mark an unmarked enemy and gain its energy. Energies reach $10^9$ and there are up to $10^5$ enemies, so the answer itself can be enormous and a step-by-step simulation of every attack is the naive trap - attacks must be batched. The subtler trap is absorbing enemies too eagerly: the enemy you keep attacking must stay unmarked.

## The key observation

Every point costs energy, and the cheapest attack available is always the weakest enemy, with energy $m = \min(\text{enemyEnergies})$. Absorbing any other enemy is pure profit once you have a point, because it only adds energy. The one enemy that must never be absorbed while you still want to attack is (a copy of) the weakest. So the total energy you can ever spend is `currentEnergy + sum(enemyEnergies) - m`, and the answer is that amount divided by `m`.

## Approach

The reference solution computes the same quantity without the closed form. Sort the array, and return 0 immediately if `currentEnergy < m` - you cannot attack and have no point to absorb with. Then sweep enemies from the largest to the smallest: convert all current energy into points with `e / m`, keep the remainder with `e % m`, and absorb the current enemy by adding its energy.

```text
sort enemyEnergies ascending
m = enemyEnergies[0]
if currentEnergy < m:
    return 0
ans = 0
e = currentEnergy
for i = n - 1 down to 0:
    ans += e / m
    e = e % m
    e += enemyEnergies[i]
return ans
```

The invariant is that `ans * m + e` equals the initial energy plus the energy of every enemy absorbed so far, and every attack has been made against the weakest enemy. Attacks are legal because `e / m` points are taken before the absorb at the same step, so at least the first point exists before any enemy is marked. At the end the leftover `e` satisfies $e = (E + S) \bmod m + m$, so `ans` equals $\lfloor (E + S)/m \rfloor - 1 = \lfloor (E + S - m)/m \rfloor$.

For optimality, any strategy with $P$ points spends at least $m$ per point, and it cannot mark every enemy - at least one enemy must stay unmarked to attack - so it absorbs at most $S - m$ energy: $P \cdot m \le E + S - m$. The sweep attains that bound, so it is optimal.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)`.
- **Space:** `O(1)` beyond the input (plus the sort's own stack).

## Edge cases

- `currentEnergy < m`: answer 0, even if absorption later would help - it needs a point first.
- Single enemy `[2]`, energy 10: `(10 + 2 - 2) / 2 = 5`.
- Several copies of the minimum: only one needs to stay unmarked; the rest are absorbed like any other enemy.
- Huge enemy energies: the point total can exceed 32-bit range in some languages, so accumulate in 64 bits.
- Zero starting energy: no attack is affordable, answer 0.
