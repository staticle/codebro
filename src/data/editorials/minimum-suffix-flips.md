`s` starts as all zeros and one operation flips every bit of a suffix `[i, n-1]`; find the minimum number of operations to reach `target`. With `n` up to `10^5`, the naive trap is a search over the `2^n` possible strings, or literally flipping suffix bits for every operation (`O(n^2)`). The key is that only the parity of the flips applied so far matters at the current position.

## The key observation

Suffix flips commute, and a position `i` is affected by exactly those flips whose start is at most `i`. Scanning left to right, every flip already applied started at a position `<= i`, so the current value of position `i` is simply the number of flips modulo two. One counter therefore carries the entire state.

## Approach

1. `flips = 0`.
2. For each character `v` of `target`, compare the current bit `flips & 1` with `v`.
3. If they differ, the only remaining move that fixes this position is to flip the suffix starting here; increment `flips`.
4. Return `flips`.

```text
flips = 0
for v in target:
    if (flips mod 2) != int(v):
        flips += 1
return flips
```

This greedy is forced, which is why it is optimal. At position `i`, earlier positions already match `target`. If the current bit is wrong, flipping at `i` fixes it; flipping at any later index cannot change `i`; flipping at an earlier index would break a position that already matches. So whenever the greedy flips, every valid solution must flip at `i` too, and when it does not flip, no solution needs to. By induction the prefix stays correct after each step, and at the end the whole string equals `target`.

Equivalently, the answer is the number of adjacent transitions in `target` read with an extra leading `'0'` - each run boundary needs exactly one flip - and the parity trick computes the same count without building that string.

## Complexity

- **Time:** `O(n)` - one comparison per character.
- **Space:** `O(1)` - a single counter.

## Edge cases

- `"00000"`: zero flips.
- `"11111"`: one flip at index `0`.
- Single character `"0"` or `"1"`: `0` or `1`.
- Alternating `"0101..."`: every position flips, `n` operations.
- Long runs: only the first position of each run triggers a flip.
