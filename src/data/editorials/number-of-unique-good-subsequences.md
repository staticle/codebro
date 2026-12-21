A subsequence is good when it is non-empty and has no leading zero - except the single string `"0"`, which is allowed. Distinctness is by string value, not by index selection, so the two copies of `"0"` in `"001"` count once. With `binary` up to 10^5 characters, enumerating the `2^n` subsequences and deduplicating them in a set is hopeless; the count must be built character by character while collapsing duplicates as they appear.

## The key observation

Partition the good subsequences by their last character. Let `A` be the set ending in `1` and `B` the set ending in `0` that start with `1`; the lone `"0"` is tracked separately. Every good string starts with `1` (except `"0"`), so appending either bit to any member of `A` or `B` stays good.

When a new bit `c` is read, every distinct good string ending in `c` is exactly `p + c` for some `p` that is empty (`c == 1` gives `"1"`) or lies in `A` or `B`: strip the last character of such a string and the remainder starts with `1` and ends in `0` or `1`. Conversely, `p + c` is good for every such `p`, and distinct `p` produce distinct strings. So the new counts are a full recount of the ending-in-`c` set, not an increment: `|A_new| = |A| + |B| + 1` for a `1`, and `|B_new| = |A| + |B|` for a `0`.

## Approach

- Keep `f = |A|`, `g = |B|` and a flag `zero` for whether any `0` has appeared.
- For each character, compute `s = f + g` first, then set `f = s + 1` on `'1'` or `g = s` (and `zero = true`) on `'0'`.
- Return `f + g + zero`, modulo `10^9 + 7`.

```text
f = g = 0
zero = false
for c in binary:
    s = f + g
    if c == "1":
        f = s + 1
    else:
        g = s
        zero = true
return (f + g + (zero ? 1 : 0)) mod (10^9 + 7)
```

The invariant is that after any prefix, `f` and `g` count exactly the distinct good strings ending in `1` and the distinct good strings ending in `0` that begin with `1`, while `zero` remembers `"0"`. The recurrence preserves it by the bijection `p -> p + c`; since that bijection is onto the whole new set, old strings are recounted through their stripped prefix rather than double counted, which is why the update replaces `f` or `g` instead of accumulating a separate delta.

## Complexity

- **Time:** `O(n)` - one constant-time update per character.
- **Space:** `O(1)` - two counters and a flag.

## Edge cases

- `"0"`: only `"0"` is good, answer 1.
- `"1"`: answer 1.
- All zeros: answer 1.
- All ones: the `n` distinct strings `"1"`, `"11"`, ... give answer `n`.
- Leading zeros before the first `1` change nothing except setting `zero`.
- Counts are reduced modulo `10^9 + 7` at every step.
