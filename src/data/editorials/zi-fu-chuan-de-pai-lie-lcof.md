Return every distinct permutation of a string of at most 8 characters, in any order. The complication is repeated characters: a plain swap-based permutation generator emits the same string once per arrangement of equal characters. Deduplicating the final list hides the waste but does not avoid it; the better move is to never create a duplicate branch.

## Approach

Depth-first search over positions with in-place swaps and a per-level `vis` set.

1. `dfs(i)` fixes position `i`; everything before it is already chosen.
2. If `i` is the last index, record the current arrangement and return.
3. Otherwise, for each `j` from `i` to the end, skip `s[j]` if that character was already tried at this level; mark it, swap `s[i]` with `s[j]`, recurse, then swap back.

The `vis` set is created fresh in every call, so it deduplicates the choices for one position without preventing the same character from appearing at different depths.

```text
dfs(i):
    if i == len(s) - 1:
        append join(s) to ans
        return
    seen = empty set
    for j in i .. len(s) - 1:
        if s[j] in seen: continue
        seen.add(s[j])
        swap s[i], s[j]
        dfs(i + 1)
        swap s[i], s[j]
```

The invariant is that on entry to `dfs(i)`, `s[0..i-1]` is a fixed prefix and `s[i..]` is exactly the multiset of unused characters. Each distinct permutation is produced once: at a given prefix the character placed at `i` is unique per branch, and two branches choosing the same character leave the same multiset for the suffix, so they would generate identical completions. Skipping the later one loses nothing, while every distinct choice is still explored. Swapping back restores the array for the next branch.

## Complexity

- **Time:** `O(n · P)`, where `P` is the number of distinct permutations and `n` the string length (each leaf copies `n` characters); at worst `O(n · n!)`.
- **Space:** `O(n)` recursion depth, plus the output.

## Edge cases

- One character: the base case fires immediately and returns one permutation.
- All characters equal: exactly one permutation.
- All distinct, length 8: 40320 permutations.
- Repeated characters interleaved, e.g. `"aba"`: only `aab`, `aba`, `baa`.
- The set must be local to a level; a single global set would wrongly prune valid permutations.
