Given a lowercase string `s` whose length `n` is a multiple of `k`, split it into `n / k` consecutive blocks of `k` characters and collapse each block to a single letter: sum the alphabet indices of its characters (`'a'` = 0, `'z'` = 25), take the sum modulo 26, and map the remainder back to a letter. With `n <= 1000` there is nothing to optimize - even rescanning each block is linear in the input. The real traps are small: using 1-based alphabet values (`'a'` = 1) shifts every hash, and treating the blocks as overlapping or leaving a partial final block. The constraint `n` divisible by `k` is what guarantees the simple loop is safe.

## Approach

Walk the string with an index `i` that advances by `k`. For each block, accumulate `t = sum(s[j] - 'a')` over `j` in `[i, i + k)`, reduce modulo 26, and append `'a' + t % 26`. Since `n` is a multiple of `k`, the loop stops exactly at the end of the string: no block is short, none is read past the end, and the blocks are disjoint and cover everything.

```text
stringHash(s, k):
    ans = empty string
    for i = 0, i += k while i < length(s):
        t = 0
        for j = i to i + k - 1:
            t += (s[j] - 'a')
        ans += char('a' + t % 26)
    return ans
```

The algorithm is a direct transcription of the definition. Each iteration consumes exactly one block and produces exactly one output letter: the inner sum is the block's hash total, the remainder is the requested `hashedChar`, and adding it to `'a'` inverts the original index mapping. Because the blocks partition `s`, the result has `n / k` letters, one per block, in order. No character contributes to more than one hash and none is skipped.

## Complexity

- **Time:** `O(n)` - each character is visited once.
- **Space:** `O(1)` working space beyond the `O(n / k)` output string.

## Edge cases

- `k == n`: one block, so the answer is a single letter.
- `k == 1`: every block is one character, whose index is already below 26, so the result equals `s`.
- A block whose index sum is a multiple of 26 hashes to `'a'` (remainder 0).
- All `'z'` characters: each block sums to `25 * k`, reduced modulo 26.
- Large `n` with small `k`: many one-letter blocks, all independent.
- The alphabet offset must be 0-based; `'a'` contributes nothing.
