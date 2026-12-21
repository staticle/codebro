We must permute `s` so that no two equal characters are adjacent, or return `""` when no such permutation exists. The constraint that matters is the frequency of the most common letter: with `n` characters, a letter that appears more than $\lceil n/2 \rceil$ times cannot be separated no matter how cleverly we shuffle. The naive trap is to try random shuffles or to only check feasibility and then trust an arbitrary ordering; the reference solution instead fills alternating slots in frequency order, which makes the separation property structural rather than accidental.

## Approach

- Count the characters and find the maximum count `mx`.
- If `mx > (n + 1) // 2`, return `""`.
- Otherwise allocate an array of `n` slots and a write index `i = 0`.
- Visit the characters from most to least frequent. For each copy, write the character at `ans[i]` and advance `i` by 2. When `i` runs past the end, reset it to 1, so the remaining copies go into the odd slots.
- Join the slots.

```text
cnt = frequencies of s
if max(cnt) > (n + 1) / 2: return ""
ans = array of n empty slots
i = 0
for (ch, v) in cnt ordered by v descending:
    while v > 0:
        ans[i] = ch
        v -= 1
        i += 2
        if i >= n: i = 1
return join(ans)
```

The write positions form the sequence $0, 2, 4, \dots$, then $1, 3, 5, \dots$. Copies of one character are consecutive in that sequence, so two copies of the same character land at positions differing by 2 - except at the wrap from the last even slot to slot 1. Crossing that wrap means the character is written more than $\lceil n/2 \rceil$ times, which the feasibility test already rejected. Hence equal characters are never adjacent, and every slot is filled exactly once because there are exactly `n` copies in total.

## Complexity

- **Time:** `O(n + 26 log 26)` - counting and placing are linear; only the fixed alphabet is sorted.
- **Space:** `O(n)` for the output array (plus `O(1)` for the alphabet-sized count table).

## Edge cases

- Single character: `mx = 1 <= 1`, written at slot 0, returns `"a"`.
- `"aaab"`: `mx = 3 > 2`, returns `""`.
- `"aab"`: writes `a` at 0 and 2, then `b` at 1, giving `"aba"`.
- `"vvvlo"`: `mx = 3 = (5 + 1) // 2`, a valid interleaving exists and is produced.
- Even length with a character at exactly `n/2`: still feasible; the odd slots absorb it after the wrap.
- The returned arrangement need not be unique - any valid one is accepted.
