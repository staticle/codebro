For every distinct mirror pair of characters, sum the absolute difference of their frequencies. Mirroring reverses each character's own set: letters map `a <-> z`, `b <-> y`, and so on, and digits map `0 <-> 9`, `1 <-> 8`. The string reaches `5 * 10^5` characters, so a single counting pass is the whole budget; the traps are double-counting pairs and forgetting characters whose mirror never appears.

## Approach

Count frequencies with a map. For each character `c` with count `v`, compute its mirror `m`: for letters, `'a' + 25 - (c - 'a')`; for digits, `'0' + (9 - (c - '0'))`. Mirroring is an involution - the mirror of `m` is `c` - so each unordered pair would be visited twice; a visited set keeps only the first visit. Add `|v - freq(m)|`, where a missing mirror contributes frequency 0.

```text
freq = count of every character in s
vis = empty set
ans = 0
for c, v in freq:
    m = mirror of c within its own alphabet
    if m in vis: continue
    vis.add(c)
    ans += abs(v - freq[m])    # freq of absent characters is 0
return ans
```

Because the mirror relation pairs every character with exactly one partner and is its own inverse, the visited set guarantees each pair contributes exactly once, from whichever member the iteration reaches first. The absolute difference is symmetric, so the choice of representative does not matter. Walk through `"ab1z9"`: every character appears once; the pairs are `(a, z)` with `|1 - 1| = 0`, `(b, y)` with `|1 - 0| = 1` (`y` is absent), `(1, 8)` with 1, and `(9, 0)` with 1, totaling 3. In `"byby"` the pair `(b, y)` has `|2 - 2| = 0`, matching the expected output.

## Complexity

- **Time:** `O(n)` for counting plus `O(|alphabet|)` for the pair loop - the alphabet is at most 36 characters.
- **Space:** `O(1)` beyond the input: at most 36 frequency entries.

## Edge cases

- A character whose mirror never appears contributes its full frequency.
- Both alphabets have even size, so no character is its own mirror; every pair contains two distinct characters.
- Letters and digits mirror only within their own ranges: `'a'` pairs with `'z'`, never with a digit.
- Single-character strings: the lone character's mirror is absent, so the answer is 1.
- Digits pair within `'0'`..`'9'`: `'4'` with `'5'`, `'0'` with `'9'`.
