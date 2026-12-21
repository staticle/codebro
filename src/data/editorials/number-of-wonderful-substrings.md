A string is wonderful when at most one letter has an odd count. `word` has up to `10^5` characters drawn from `'a'..'j'`, so there are about `5 * 10^9` substrings - the naive trap of checking each substring's ten letter counts is hopeless. The constraint that makes the problem tractable is the alphabet size: ten letters means the parity state of a substring fits in a 10-bit mask.

## The key observation

Only parities matter. Let `mask(i)` be the 10-bit mask whose bit `c` is the parity of the count of letter `c` in `word[0..i)`. The substring `word[l..r)` has parity `mask(r) XOR mask(l)` - counts subtract, and parity subtraction is XOR. It is wonderful iff that XOR is 0 (all counts even) or a single bit (exactly one odd). So for each right endpoint, count earlier prefixes whose mask is `mask(r)` or `mask(r) XOR (1 << c)` for some letter `c`.

## Approach

Keep `cnt[x]`, how many prefixes seen so far have mask `x`, with the empty prefix counted once (`cnt[0] = 1`). Extend the mask one character at a time.

```text
cnt[0] = 1
mask = 0
answer = 0
for c in word:
    mask = mask XOR (1 << (c - 'a'))
    answer += cnt[mask]
    for i in 0..9:
        answer += cnt[mask XOR (1 << i)]
    cnt[mask] += 1
return answer
```

Before processing a character, `cnt[x]` counts exactly the prefixes ending at positions `0..i`. Each such prefix `l` paired with the current right end `r` is one substring, and it is wonderful exactly when `mask(l) XOR mask(r)` has at most one bit - exactly the masks summed. Every substring has a unique right endpoint and a unique left endpoint, so it is counted exactly once. The C++ reference's `int cnt[1024] = {1}` is the same initialization: C zero-fills the rest of the array.

## Complexity

- **Time:** `O(10 * n)` = `O(n)` - one constant-size inner loop per character.
- **Space:** `O(2^10)` = `O(1)` for the mask counts.

## Edge cases

- Single character: always wonderful, answer at least 1.
- All identical letters: every substring involves one letter, so its mask is 0 or one bit - all `n(n+1)/2` substrings are wonderful.
- The answer can exceed 32 bits (up to ~`5 * 10^9` substrings), which is why Java returns `long` and Rust accumulates `i64`.
- Letters outside `'a'..'j'` would need a wider mask; the constraints rule them out.
