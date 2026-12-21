Count the non-empty substrings of `s` whose first and last characters are equal. With `n <= 10^5` the answer reaches `n(n+1)/2`, about five billion, so it needs 64 bits. The naive trap is enumerating substrings and comparing their ends - `O(n^2)` pairs - when only the endpoints matter.

## The key observation

Fix the end position `i` with character `c`. A substring ending at `i` starts and ends with the same letter exactly when it starts at some occurrence of `c` at or before `i` - each such start gives one valid substring, including the length-1 substring starting at `i` itself. So the contribution of position `i` is simply the number of occurrences of `c` seen so far, including this one.

## Approach

Keep a 26-slot counter, increment the counter for each character, and add the new count to the answer.

```text
cnt = [0] * 26
ans = 0
for c in s:
    cnt[c] += 1
    ans += cnt[c]
return ans
```

After processing position `i`, `cnt[c]` equals the number of occurrences of `c` in `s[0..i]`. Each occurrence `j` of `c` with `j <= i` defines the valid substring `s[j..i]`, which begins and ends with `c`, and every valid substring ending at `i` arises from exactly one such start. Summing over all ends therefore counts each valid substring exactly once, by its unique end index - no double counting, no misses. A run of `m` equal characters illustrates it: the counts added are `1 + 2 + ... + m = m(m+1)/2`, exactly the number of substrings inside the run, and every one of them is valid.

## Complexity

- **Time:** `O(n)` - one pass, constant work per character.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- `s = "a"`: one substring, answer `1`.
- All characters equal: `n(n+1)/2`, which overflows 32 bits at `n = 10^5` - use a 64-bit accumulator.
- All characters distinct: only the `n` length-1 substrings qualify.
- `"abcba"`: counts add to `1+1+1+2+2 = 7`.
