Compress the string run by run, but a run is emitted as chunks of at most 9, each chunk written as its length followed by the character. With up to $2 \cdot 10^5$ characters, the traps are emitting a run's full length at once (`10a` instead of `9a1a`), forgetting that a run of 20 becomes `9a9a2a`, and building the result with repeated string concatenation that copies it each time. One pass over the input, appending pieces to a list, is linear.

## Approach

- Scan with index `i`; extend `j` while `word[j] == word[i]`.
- The run length is `k = j - i`; while `k > 0`, take `x = min(9, k)`, append `str(x) + word[i]`, and subtract `x`.
- Continue from `i = j`.

```text
ans = []
i = 0
while i < n:
    j = i + 1
    while j < n and word[j] == word[i]:
        j += 1
    k = j - i
    while k > 0:
        x = min(9, k)
        ans.append(str(x) + word[i])
        k -= x
    i = j
return join(ans)
```

Each maximal run is consumed exactly once, and the inner loop splits it into chunks of 9, 9, ..., remainder - precisely what repeatedly removing "the maximum prefix of one repeated character, at most 9 times" produces. Every chunk is non-empty and carries its own count, and joining the pieces in order reproduces the compressed string. Runs of different characters never interact, so processing them independently is valid.

## Complexity

- **Time:** `O(n)` - each character is examined once and written once.
- **Space:** `O(n)` for the output pieces (the result itself can be longer than the input, e.g. all distinct characters).

## Edge cases

- A single character becomes `1a`.
- A run of exactly 9 gives `9a`; 10 gives `9a1a`; 18 gives `9a9a`.
- All characters distinct: `1a1b1c...`.
- No chunk of length 0 is ever emitted, since the loop stops at `k = 0`.
- The input is guaranteed non-empty, but the code also handles an empty string naturally.
