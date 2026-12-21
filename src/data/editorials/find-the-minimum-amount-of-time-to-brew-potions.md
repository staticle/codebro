`n` wizards stand in a fixed order and must brew `m` potions in order. Potion `j` passes through every wizard sequentially, and wizard `i` spends `skill[i] * mana[j]` time on it. The delicate part: a potion must be handed on immediately, so no wizard may make it wait - if a wizard is still busy, the whole potion must start later. With `n, m <= 5000`, simulating each potion naively and letting it wait at busy wizards gives the wrong answer, and rescheduling from scratch per potion is `O(m n^2)`. A second trap is ignoring the wizards' state from the previous potion.

## The key observation

Fix one potion of mana `x` and let `f[i]` be the time wizard `i` becomes free. Without waiting, if the potion starts at `s0`, wizard `i` begins at `s0 + prefix[i]`, where `prefix[i]` is the total work of wizards before `i` (times `x`). Feasibility is `s0 + prefix[i] >= f[i]` for every `i`, so the earliest start is `s0 = max(f[i] - prefix[i])` and the finish is `s0 + total`, with `total = sum(skill) * x`.

The forward sweep `tot = max(tot, f[i]) + skill[i] * x` computes exactly that finish without ever forming `prefix`: unrolled, it equals `max_j (f[j] + suffixWork[j]) = total + max_j (f[j] - prefix[j])`.

## Approach

The reference solution keeps `f[i]` = when wizard `i` finishes its current potion, initially 0, and for each mana `x`:

- Forward: `tot = 0`; for each wizard, `tot = max(tot, f[i]) + skill[i] * x`. This is the potion's completion time given the release times `f`.
- Backward: set `f[n-1] = tot`, then for `i` from `n-2` down to 0, `f[i] = f[i+1] - skill[i+1] * x`. This strips the fictitious waits: in the synchronized schedule consecutive wizards differ by exactly `skill[i+1] * x`, so `f[i]` becomes wizard `i`'s true finish time.

```text
n = len(skill)
f = [0] * n
for x in mana:
    tot = 0
    for i in 0 .. n - 1:
        tot = max(tot, f[i]) + skill[i] * x
    f[n - 1] = tot
    for i in n - 2 .. 0:
        f[i] = f[i + 1] - skill[i + 1] * x
return f[n - 1]
```

Before each potion, `f` is a valid free-time vector, so the forward unrolling computes the minimum completion time over all feasible starts (the max is precisely the tightest lower bound on `s0`). The backward pass reconstructs the no-wait finish times `finish[i]`, satisfying `finish[i+1] = finish[i] + skill[i+1] * x` and `finish[n-1] = tot`, so `f` is valid again for the next potion. Brewing in the given order is optimal because an earlier finish never makes a later potion slower - the free-time vector fully summarizes the past.

## Complexity

- **Time:** `O(n m)` - two sweeps over the wizards per potion.
- **Space:** `O(n)` for the free-time array.

## Edge cases

- `n = 1`: `f[0]` accumulates `skill[0] * x` for each potion, as expected.
- `m = 1`: one potion, the answer is `sum(skill) * mana[0]` when all wizards start free.
- All skills equal: the schedule is a simple pipeline and the backward pass keeps every finish time consistent.
- Large values: `5000^3` exceeds 32 bits, so the accumulator must be 64-bit (`long`).
- Potions with small mana still wait for wizards busy with an earlier potion - the `max` in the forward pass handles that.
