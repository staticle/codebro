Given `s` and a permutation `indices`, the character at position `i` must end up at position `indices[i]`; return the resulting string. The length is at most `100`, so any clear method works. The naive trap is shuffling in place: once you write a character to its destination you may overwrite one you have not read yet, and following the permutation cycles to fix that is far more code than the problem deserves. Since `indices` is a permutation, a fresh output array has no such conflict.

## Approach

1. Allocate an output array of `n` empty slots.
2. Walk `i` from `0` to `n - 1` and write `s[i]` into slot `indices[i]`.
3. Join the slots into a string and return it.

```text
ans = array of n empty slots
for i in 0..n-1:
    ans[indices[i]] = s[i]
return join(ans)
```

The direction of the mapping is the only place to go wrong: the statement says the character currently at `i` moves to `indices[i]`, which is `ans[indices[i]] = s[i]`, not `ans[i] = s[indices[i]]` (that would apply the inverse permutation).

The correctness argument is direct: after the loop, for every `i` the character `s[i]` sits at exactly `indices[i]`, which is precisely the required shuffled position. Because `indices` is a permutation - all values unique and in `0..n-1` - each slot is written exactly once: no character is overwritten and no slot is left empty. Hence `ans` contains all characters of `s` at their mandated positions.

## Complexity

- **Time:** `O(n)` - one write per character plus the join.
- **Space:** `O(n)` - the output array, unavoidable since the result is returned whole.

## Edge cases

- Identity permutation `[0, 1, ..., n-1]`: returns `s` unchanged.
- `n = 1`: returns the single character.
- Reversal `[n-1, ..., 0]`: returns the reversed string.
- Duplicate letters in `s`: harmless, because the permutation is over positions, not values.
- Guaranteed permutation: if `indices` had duplicates, a slot could be overwritten and another left empty - the constraints rule that out.
