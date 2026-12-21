`read4(buf4)` copies up to four characters from the file into `buf4`, advances the file pointer, and returns how many it copied. Implement `read(buf, n)` that copies the next `n` characters into `buf`, returning the number actually copied. The hard part is the "call multiple times" clause: `read` keeps state between calls, so characters that `read4` already pulled from the file but that did not fit into the caller's `n` must be delivered on a later call.

The naive trap is the single-call solution: call `read4` once per four requested characters and copy directly into `buf`. That loses the tail of the last `read4` block whenever `n` is not a multiple of four, so the next call skips characters.

## Approach

Store three fields on the instance: a four-character `buf4`, `i` - the next character in `buf4` to deliver - and `size` - how many characters in `buf4` came from the file. Initialize `i = size = 0`.

For one `read(buf, n)`:

- Copy characters from `buf4[i..size)` into `buf` until either `n` characters are copied or the stash is exhausted.
- When the stash is exhausted and more characters are needed, call `read4(buf4)`, reset `i = 0` and set `size` to its return value.
- If `read4` returns 0, the file is at EOF: stop.
- Return the number copied.

```text
read(buf, n):
    j = 0
    while j < n:
        if i == size:
            size = read4(buf4)
            i = 0
            if size == 0:
                break
        while j < n and i < size:
            buf[j] = buf4[i]
            i += 1
            j += 1
    return j
```

Invariant at the top of the outer loop: `buf4[i..size)` are exactly the characters already taken from the file but not yet handed to the caller, and `buf[0..j)` holds the `j` characters delivered by this call. Refilling only happens when the stash is empty, so no character is skipped, and the inner loop stops at `n`, so no character beyond the request is delivered - the rest stays stashed for the next call.

## Complexity

- **Time:** `O(n)` per call for copying, plus `O(n/4)` calls to `read4`; across all calls each character read from the file is delivered once, so the total is `O(N)` for `N` characters requested.
- **Space:** `O(1)` - a four-character stash and two indices, regardless of `n`.

## Edge cases

- `n = 0`: returns 0 without calling `read4`.
- File shorter than `n`: returns the short count, then 0 on later calls.
- Calls that split a four-character block, e.g. `"abc"` with requests 1, 2, 1: returns 1, 2, 0 with no lost characters.
- Repeated calls after EOF: `read4` keeps returning 0, each call returns 0.
- State is per instance; the constructor resets it between test cases.
