A word of length `n` is `k`-periodic when it is some length-`k` string `s` repeated `n/k` times. One operation copies any length-`k` block aligned at a multiple of `k` over another aligned block. Since `k` divides `n`, the word splits cleanly into `n/k` blocks of length `k`, and - this is the point - an operation can only ever write an existing block. The naive trap is counting mismatched characters or trying to synthesize a new block; the right unit is the block, and one operation per block is enough.

## Approach

Cut the word into blocks `word[0:k]`, `word[k:2k]`, ... and count how often each distinct block occurs. If the most common block occurs `f` times, keep it as `s` and overwrite the other `n/k - f` blocks with it, one operation each. The answer is `n/k - f`.

```text
n = len(word)
count = empty map
for i in 0, k, 2k, ..., n - k:
    count[word[i .. i + k - 1]] += 1
return n / k - max(count.values())
```

A word is `k`-periodic exactly when all `n/k` blocks are equal, so the target is one block value. For necessity, fix the final block value `s`: every block different from `s` must be overwritten at least once (a block only changes by being the target of an operation, and each operation changes exactly one block), so at least `n/k - freq(s)` operations are needed - and that is at least `n/k - f` because `freq(s) <= f`. For sufficiency, copying the most frequent block into each differing block achieves `n/k - f`. Hence the minimum.

## Complexity

- **Time:** `O(n)` - slicing all blocks touches each character once, and counting is linear in the number of blocks.
- **Space:** `O(n/k)` for the block counts.

## Edge cases

- `k = n`: there is a single block, so the answer is `0`.
- Already `k`-periodic: the most common block is the only block, answer `0`.
- All blocks distinct: answer `n/k - 1`.
- `k = 1`: blocks are single characters and the answer is `n - (maximum character frequency)`.
- `"leetcodeleet", k = 4`: blocks `leet`, `code`, `leet` - answer `3 - 2 = 1`.
