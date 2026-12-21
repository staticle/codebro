You must permute `s` into `t` so that every `y` appears before every `x`, where `x` and `y` are distinct lowercase letters. The requirement is only about the two special letters - all other characters may sit anywhere - so the naive trap is over-engineering: sorting by a custom key, or bucketing into three groups, when the problem is really a single partition. You do not need to order anything beyond pulling the `y` characters to the front.

## Approach

One forward scan with two pointers partitions the array in place:

1. Walk `j` over the characters of `t`.
2. Whenever `t[j] == y`, swap it with `t[i]` and advance `i`.
3. Return the joined result.

The `y` characters accumulate at the front in scan order, and everything else - including every `x` - ends up behind them.

```text
t = list(s)
i = 0
for j in 0 .. len(t) - 1:
    if t[j] == y:
        swap t[i] and t[j]
        i += 1
return join(t)
```

The invariant is that after processing index `j`, the prefix `[0, i)` consists exactly of the `y` characters seen so far, nothing else. When the swap fires, `t[i]` holds a non-`y` character (or is past the filled region), so the swap parks a `y` at position `i` and moves the non-`y` character to `j`, which the scan then re-examines; `x != y` guarantees an `x` is never moved into the front region, so every `x` stays at index at least `i`, and `i` only ever advances over `y` characters. At the end all `count(y)` copies of `y` occupy `[0, count(y))` and every remaining character, `x` included, sits at index `>= count(y)`, which is exactly the required ordering. The arrangement is a valid permutation because swapping only permutes the multiset of characters.

## Complexity

- **Time:** `O(n)` - one pass, each position visited at most twice (a swapped-in character is rechecked once).
- **Space:** `O(1)` extra, beyond the output array.

## Edge cases

- `y` absent from `s`: no swaps fire, `s` is returned unchanged - already valid.
- `x` absent: any arrangement satisfies the constraint; the partition still works.
- All characters are `y`: everything is vacuously ordered.
- Single-character strings: the scan trivially handles them.
- Other letters keep whatever relative order the swaps leave them in; the problem accepts any valid `t`, so no stability is required.