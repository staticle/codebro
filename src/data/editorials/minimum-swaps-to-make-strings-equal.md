We may swap any two characters belonging to different strings, and want `s1` and `s2` identical with the fewest swaps, or `-1` if it is impossible. Searching over string states is hopeless, but positions where the strings already agree never need to be touched: only mismatches matter, and every mismatch is one of two kinds - `s1[i] = x, s2[i] = y` or `s1[i] = y, s2[i] = x`. Counting those two kinds is enough to decide everything.

## Approach

Scan the positions once and count `xy` mismatches and `yx` mismatches. Two mismatches of the same kind are fixed by a single swap: at positions $i$ and $j$ both `xy`, swapping `s1[j]` with `s2[i]` turns both into matches. One mismatch of each kind needs two swaps: first a swap creates two mismatches of the same kind, then the previous case applies. So the cost is `xy // 2 + yx // 2` for the paired ones, plus 2 if one of each remains, which is exactly `xy % 2 + yx % 2`.

Feasibility is a parity condition. The total number of `x` characters over both strings never changes, and a final pair of equal strings has an even total (each position contributes 0 or 2). Initially the total is `2 * (positions with x in both) + xy + yx`, so `xy + yx` must be even; if it is odd, return `-1`. If it is even, the construction above always succeeds.

```text
xy = 0; yx = 0
for i in 0..n-1:
    if s1[i] == "x" and s2[i] == "y": xy += 1
    if s1[i] == "y" and s2[i] == "x": yx += 1
if (xy + yx) is odd: return -1
return xy // 2 + yx // 2 + (xy % 2) + (yx % 2)
```

The lower bound is that each swap touches at most two positions: a swap can fix two mismatches only when they are of the same kind, and a mixed pair cannot be fixed in one swap because exchanging a character between the two positions leaves one mismatch of each kind. Hence at least `xy // 2 + yx // 2` swaps are needed for pairs, and the leftovers cost 2. The construction meets that bound, so the formula is optimal. The parity check is necessary by the invariant above and sufficient because the construction finishes whenever it passes.

## Complexity

- **Time:** $O(n)$ - one scan.
- **Space:** $O(1)$ - two counters.

## Edge cases

- Already equal strings: `xy = yx = 0`, answer 0.
- Odd total mismatches, e.g. `s1 = "xx"`, `s2 = "xy"`: impossible, `-1`.
- `s1 = "xx"`, `s2 = "yy"`: one swap fixes both positions.
- `s1 = "xy"`, `s2 = "yx"`: one of each kind, two swaps.
- Long runs of the same mismatch pair up cheaply; only the parity of each kind matters at the end.
- Lengths are equal by constraint, so no length check is needed.
