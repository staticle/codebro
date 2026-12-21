`n` bulbs start on, and four buttons flip all bulbs, the even-labelled ones, the odd-labelled ones, or the labels $1, 4, 7, \dots$ ($3k+1$). You must press buttons exactly `presses` times and count the distinct final configurations. With both inputs up to 1000, enumerating press sequences ($4^{presses}$) or bulb states ($2^n$) is out of the question. The naive trap is simulation; the structure collapses both dimensions.

## The key observation

Two presses of the same button cancel, since the operations are XOR, so only the parity of each button's press count matters. A parity set with `c` pressed buttons is reachable iff `c <= presses` and `c` has the same parity as `presses` - leftover presses are wasted in pairs. Also, the four patterns are periodic with period dividing 6 (periods 1, 2, 2 and 3), so bulbs with the same label modulo 6 behave identically and the first six bulbs determine everything. Clamp `n` to 6 and encode a state as a 6-bit mask.

## Approach

Encode the effects as 6-bit masks: all = `111111`, even = `010101`, odd = `101010`, and $3k+1$ = `100100` (residues 1 and 4). Enumerate all 16 parity masks. For each, if its popcount is at most `presses` and matches its parity, XOR the effects of its buttons, keep the low six bits, shift right by `6 - n` to retain only the first `n` bulbs, and insert the result into a set. The answer is the set size.

```text
ops = [0b111111, 0b010101, 0b101010, 0b100100]
n = min(n, 6)
seen = empty set
for mask in 0 .. 15:
    c = popcount(mask)
    if c <= presses and c % 2 == presses % 2:
        state = 0
        for i in 0 .. 3:
            if mask has bit i: state ^= ops[i]
        state &= 0b111111
        state >>= 6 - n
        seen.add(state)
return size(seen)
```

Every reachable final state corresponds to a parity mask satisfying the two conditions, and every such mask is reachable by pressing its buttons once and burning the rest in pairs, so the enumeration is exactly the reachable set. Because the operations are 6-periodic, a configuration is determined by its first six bulbs, and the shift keeps exactly the relevant bits - all of them when `n >= 6`, the first `n` otherwise. Counting distinct masks therefore counts distinct configurations.

## Complexity

- **Time:** `O(1)` - 16 masks with four operations each, independent of `n` and `presses`.
- **Space:** `O(1)` - at most 16 masks in the set.

## Edge cases

- `presses = 0`: only the initial all-on state, so 1.
- `n = 1, presses = 1`: 2.
- `n = 2, presses = 1`: 3.
- `n >= 3, presses >= 3`: 8, all combinations become reachable.
- Large `presses`: extra pairs add nothing, the parity condition handles them.
- `n > 6`: bulbs beyond the sixth mirror the first six, so clamping loses nothing.
