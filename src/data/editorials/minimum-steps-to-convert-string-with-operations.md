Split `word1` into contiguous pieces; inside a piece you may replace any index, swap two characters, or reverse the piece, with each index used at most once per operation type, paying one per operation. Minimize the total. The trap is reasoning about operations across the whole string at once: swaps only help inside a piece, so the split itself is a DP over prefixes, and the cost of a piece has a small closed form.

## Approach

For a piece `[l, r]` and a choice `rev`, align `word1` with `word2` directly or after reversing the piece (the reverse costs one operation). Walk the aligned pairs `(a, b)`; when `a != b` the index needs an operation. A swap fixes two mismatches at once exactly when one needs `a -> b` and another needs `b -> a`, so keep pending directional needs: if the opposite need is pending, match it (one swap); otherwise record this need and count one replace. The piece cost is the number of unmatched mismatches, plus one if reversed. The DP is `f[i] = min over j < i of f[j] + min(cost(j, i-1, false), 1 + cost(j, i-1, true))`.

```text
cost(l, r, rev):
    pending = empty counter, ops = 0
    for i = l .. r:
        j = rev ? r - (i - l) : i
        a = word1[j], b = word2[i]
        if a != b:
            if pending[b, a] > 0: pending[b, a] -= 1   // one swap fixes both
            else: pending[a, b] += 1; ops += 1          // needs a replace
    return ops

f[0] = 0
for i = 1 .. n:
    f[i] = min over j = 0 .. i-1 of f[j] + min(cost(j, i-1, false), 1 + cost(j, i-1, true))
return f[n]
```

Within a piece every mismatched index must appear in some operation. A swap benefits exactly two mismatches, and only complementary ones, so the maximum number of swaps is the sum over unordered letter pairs of the smaller directional count - exactly what the greedy pairing produces, since it matches whenever possible. The rest need replaces, so `cost` is exact. Reversing twice is the identity and an index can be reversed at most once, so trying zero or one reverse per piece is exhaustive. Finally `f` is correct by the last-piece decomposition: the optimal split's last piece starts at some `j`, and `f[j]` is optimal by induction.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` pieces, each cost `O(n)` computed for both orientations; `n <= 100`.
- **Space:** `O(n)` for the DP array (the cost function uses a 26 x 26 table).

## Edge cases

- A piece of length 1 costs 0 if equal, otherwise 1 - reversing it never helps.
- Reversing can beat swapping: `abcdef -> fedabc` takes a reverse plus one swap.
- A piece that is already correct costs 0; the `+1` reverse option loses the `min`.
- Swapping identical characters is pointless and is never counted.
- `f[0] = 0` and the first DP step handle the first character.
- The greedy pairing total is independent of the order in which mismatches arrive.
