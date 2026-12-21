We have `x` copies of `"AA"`, `y` copies of `"BB"` and `z` copies of `"AB"`, and want the longest concatenation containing no `"AAA"` or `"BBB"`. The blocks are tiny but the counts reach 50, so the naive traps are real: enumerating permutations or running a DP over counts explodes, and a greedy that just appends whatever fits locally can waste a block. What the problem actually asks is how many blocks of each kind can coexist before a run of three identical letters is forced.

## The key observation

Look at the blocks as units. `"AA"` ends in `A`, `"AB"` starts with `A`, and `"BB"` starts with `B`. So immediately after an `"AA"` block only a `"BB"` block may come - following it with `"AA"` or `"AB"` would create `"AAA"`. Between two `"AA"` blocks there must therefore be at least one `"BB"` block, and symmetrically between two `"BB"` blocks at least one `"AA"`. The `"AB"` blocks are glue that never forces a triple on its own; they can always be parked at the end of a chain that finishes with a `B`, or between a `"BB"` and an `"AA"`.

## Approach

This yields a closed form rather than a search. If `x < y`, at most `x` `"AA"` blocks can be used, and at most `x + 1` `"BB"` blocks can be separated by them, plus all `z` `"AB"` blocks - a total of `2x + z + 1` blocks of length two. The symmetric bound holds when `x > y`. If `x == y`, the `"AA"` and `"BB"` blocks alternate perfectly and every block is usable.

```text
if x < y:
    return (x * 2 + z + 1) * 2
if x > y:
    return (y * 2 + z + 1) * 2
return (x + y + z) * 2
```

The construction matching each bound is: alternate the minority block with the majority one, spend the single surplus majority block, and append all `"AB"` blocks after a `"BB"` (or between a `"BB"` and an `"AA"`). In the equal case alternate `"AA"` and `"BB"` so the chain ends on `"BB"`, with the `"AB"` blocks appended.

The upper bound is the invariant: in any valid string, the number of `"AA"` blocks used is at most one more than the number of `"BB"` blocks and vice versa, because consecutive same-kind blocks would need another kind in between. With `x` available, `"AA"` usage is capped at `x`, `"BB"` at `x + 1`, and all `"AB"` at `z`; the formula is exactly that cap. The construction attains the cap, so the bound is tight. In the equal case both caps coincide at `x`, giving `x + x + z` blocks.

## Complexity

- **Time:** `O(1)` - three comparisons and arithmetic.
- **Space:** `O(1)`.

## Edge cases

- `x == y`: all blocks are used, `(x + y + z) * 2`.
- `x` and `y` differ by many: still only one surplus block of the majority kind fits.
- `z` large: every `"AB"` is always usable, so the answer grows by `2z` in all branches.
- `x == y == 1, z == 1`: alternate `BB AA` and append `AB`, length 6.
- No `"AB"` blocks (outside the stated constraints): the formulas reduce to the pure alternation bounds.
