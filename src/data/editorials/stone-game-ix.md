Stones carry arbitrary values, but during play only the running sum modulo 3 matters: the player who removes a stone and makes that sum divisible by 3 loses immediately, and if the row empties first, Bob wins no matter whose turn it is. With $n \le 10^5$ a game tree is hopeless, and a naive "count stones and compare" misses that zero-residue stones are passes which flip the turn without changing the sum. The reference reduces the whole game to parity.

## The key observation

Classify stones by residue mod 3: $c_0, c_1, c_2$. While the running sum is 1, the only safe nonzero residue is 1 (playing 2 makes the sum 0); while it is 2, the only safe nonzero residue is 2. Safe nonzero stones are therefore forced to alternate, and a residue-0 stone never changes the sum - it is a pure pass, safe whenever the sum is nonzero.

## Approach

For each possible first residue (1 or 2), compute how many safe moves exist:

1. Alice takes one stone of that residue; the sum becomes nonzero.
2. Pairs of the two nonzero residues consume 2 moves each; there are $\min(a, b)$ pairs, where $a$ is the remaining count of the first residue and $b$ of the other.
3. All $c_0$ zero stones are safe passes and add one move each.
4. If $a > b$, one extra stone of the first residue can still be played safely.

Then, if stones remain, the player to move must lose; Alice wins iff the number of safe moves is odd. If none remain, Bob wins - detected by the final $a \ne b$ test.

```text
c0, c1, c2 = counts of stones by residue mod 3

check(a, b, z):        # a: residue taken first, b: the other, z: zeros
    if a == 0: return false
    a -= 1
    r = 1 + 2 * min(a, b) + z
    if a > b:
        a -= 1
        r += 1
    return r odd and a != b

return check(c1, c2, c0) or check(c2, c1, c0)
```

Why the number of safe moves is fixed: during safe play the running sum is never 0, so the residue that keeps it nonzero is determined by the current sum, not by the player. Every zero stone is safe and consumes one turn. Hence every line of play removes exactly the same $r$ stones safely. After $r$ moves:

- If stones remain, the mover has no safe option and loses; odd $r$ means Bob moves next, so Alice wins.
- If none remain, Bob wins automatically.

The remaining-stone condition is exactly $a \ne b$: leftovers are $b - a$ when $a \le b$, and $(a - 1) - b$ after the extra decrement when $a > b$, both zero precisely when the final $a$ equals $b$. The two calls cover Alice's only sensible first choices - taking a zero stone first loses at once - and an empty nonzero pool is rejected by the first guard.

## Complexity

- **Time:** $O(n)$ - one pass to count residues.
- **Space:** $O(1)$ - three counters.

## Edge cases

- Only zero stones: Alice must play one and loses - both checks fail.
- One nonzero stone and no zeros: Alice plays it, the row empties, Bob wins.
- `[1, 3]`: safe moves are 1 and 3 - even, so Bob wins.
- Equal nonzero counts after the chain: the row empties, so `a != b` rejects an odd-parity win.
- Many zeros: they flip the parity of $r$ and can change the winner.
