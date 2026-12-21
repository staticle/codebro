Given a binary string `s`, count the prefixes whose characters can be rearranged into an alternating string. With `|s| <= 100` any polynomial scan works, but the trap is trying to build or simulate an actual arrangement for each prefix: checking "rearrangeable into alternating" by construction is needlessly fiddly when the property has a one-line characterization.

## The key observation

A binary string of length `L` rearranges into an alternating string if and only if the two character counts differ by at most `1`. An alternating string of length `L` uses `ceil(L / 2)` of one character and `floor(L / 2)` of the other; conversely, if the counts are that balanced, placing the majority character on every other slot produces a valid arrangement. So validity depends only on the running difference between the number of `1`s and `0`s.

## Approach

- Scan `s` left to right, keeping `t = (#'1' - #'0')` over the prefix seen so far.
- Add `1` when the character is `1`, subtract `1` when it is `0`.
- Count the prefix whenever `abs(t) <= 1`; that single test is exactly the rearrangeability condition.

```text
ans = 0
t = 0
for c in s:
    t += 1 if c == '1' else -1
    if abs(t) <= 1:
        ans += 1
return ans
```

After processing `k` characters, `t` equals the exact difference of the two counts in that prefix, and the criterion above is necessary and sufficient: a difference of `2` or more forces two equal characters adjacent in any arrangement, while a difference of at most `1` always admits the interleaving. Each prefix is tested once, at the moment it completes, so the counter tallies exactly the valid prefixes.

## Complexity

- **Time:** `O(n)` - one pass with constant work per character.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single character: always valid, answer at least `1`.
- `"00"`: only the first prefix is valid, since `|t|` reaches `2`.
- A perfectly alternating string such as `"101"`: every prefix is valid, answer `n`.
- Long runs of one character: validity dies at length `2` and never returns.
- Strings starting with either character behave identically - the test is on `abs(t)`.