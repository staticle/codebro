Split `message` into the fewest parts such that part `a` of `b` ends with the suffix `<a/b>` and every part is exactly `limit` characters long except the last, which is at most `limit`. Return `[]` if impossible. The message reaches 10^4 characters. The naive traps are assuming a constant suffix length, or binary searching the number of parts while ignoring that the suffix length depends on both the index's digit count and the total's digit count - and those change at 10, 100, and so on.

## The key observation

For a fixed number of parts `k`, the suffixes are fully determined, so the total room for the message is determined too:

`capacity(k) = k * limit - sum(digits(a) for a in 1..k) - k * digits(k) - 3 * k`

(the `3` is for `<`, `/`, `>` in each suffix). If `capacity(k) < len(message)`, `k` parts are impossible, and the first `k` whose capacity covers the message gives the fewest parts.

## Approach

- Keep `digit_sum = sum(digits(a))` incrementally while trying `k = 1, 2, ...`.
- Compute `capacity = k * limit - (digit_sum + k * digits(k) + 3 * k)` and stop at the first `k` with `capacity >= n`.
- Build the parts: for `a = 1..k`, the suffix is `<a/k>` and the part takes the next `limit - len(suffix)` characters of the message. Advance a cursor; the last part naturally receives the remainder.
- If no `k` works, return `[]`.

```text
n = len(message)
digit_sum = 0
for k in 1..n:
    digit_sum += digits(k)
    capacity = k * limit - (digit_sum + k * digits(k) + 3 * k)
    if capacity >= n:
        parts = []
        i = 0
        for a in 1..k:
            tail = "<" + a + "/" + k + ">"
            take = limit - len(tail)
            parts.append(message[i .. i + take - 1] + tail)
            i += take
        return parts
return []
```

For `k` parts every suffix length is fixed, so `capacity(k)` is exactly the maximum number of message characters the parts can carry; if it is below `n`, no arrangement of `k` parts can hold the message and skipping `k` is safe. The loop returns at the smallest feasible `k`, hence the fewest parts. In the build, part `a` is filled with its suffix plus the next `take` characters, and the capacity accounting guarantees the cursor reaches the end of the message no later than the final part, with only that part possibly shorter. If the loop ends, no part count works and `[]` is correct.

## Complexity

- **Time:** `O(n)` - at most `n` constant-time iterations of the `k` loop for these constraints, and the build scans the message once.
- **Space:** `O(n)` - the returned parts.

## Edge cases

- `limit` smaller than the shortest suffix `<1/1>` (5 characters): no `k` can work, return `[]`.
- One part: possible only when `limit - 5 >= n`.
- Exact capacity: the last part is exactly `limit` long.
- Digit boundaries (`9 -> 10`, `99 -> 100`): both the suffix digits and the per-part cost jump; the loop recomputes the capacity for every `k`, so nothing is stale.
- A part can be only its suffix (`take = 0`) when `limit` equals the suffix length.
- The last part absorbs whatever remains and may be much shorter than `limit`.
