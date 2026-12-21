Numbers $1..n$ are repeatedly pruned: first remove every other number starting from the left, then from the right, alternating, until one remains. With $n$ up to $10^9$, even an $O(n)$ array simulation is too slow and storing the list is impossible. The key observation is that the survivors are never arbitrary - after each pass they still form an arithmetic progression. So the whole list can be represented by its first term, last term, step, and count, and a pass updates those four numbers in constant time.

## Approach

Track `a1` (smallest survivor), `an` (largest), `step` (gap), `cnt` (how many remain), and the pass direction.

- Start with `a1 = 1`, `an = n`, `step = 1`, `cnt = n`, direction left.
- Left-to-right: the first element is always removed, so `a1 += step`. If `cnt` is odd, the last element is removed too, so `an -= step`.
- Right-to-left: the last element is always removed, so `an -= step`. If `cnt` is odd, the first is removed too, so `a1 += step`.
- After each pass, `cnt = floor(cnt / 2)`, `step *= 2`, and the direction flips.
- Stop when one element remains and return `a1`.

```text
a1 = 1; an = n; step = 1; cnt = n; pass = 0
while cnt > 1:
    if pass is even:          # left to right
        a1 += step
        if cnt is odd: an -= step
    else:                     # right to left
        an -= step
        if cnt is odd: a1 += step
    cnt = cnt // 2
    step = step * 2
    pass += 1
return a1
```

The invariant is that the survivors are exactly `a1, a1 + step, ..., an`, with `cnt` terms. Initially that is the whole range. Removing every other term from either end of an arithmetic progression leaves an arithmetic progression with twice the gap, so the invariant is preserved; the endpoint updates encode which ends were actually removed. From the left, the first term always goes, and when `cnt` is odd the last term is at an odd position and goes too. From the right the roles are mirrored. When `cnt` becomes 1, `a1` and `an` coincide, so returning `a1` returns the sole survivor.

## Complexity

- **Time:** $O(\log n)$ - `cnt` halves each pass.
- **Space:** $O(1)$ - five integers.

## Edge cases

- `n = 1`: the loop never runs, returns `1`.
- `n = 2`: left pass removes `1`, returns `2`.
- `n = 9`: returns `6`; parity of `cnt` is what makes the endpoints move correctly.
- Odd versus even counts: with an even count, only the starting end loses an element; with an odd count both ends do.
- Direction matters: the same count gives different updates from the left and from the right.
