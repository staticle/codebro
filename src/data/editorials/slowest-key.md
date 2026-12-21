A sequence of key presses has release times, so each press lasts from the previous release (or time 0 for the first) until its own release. We must return the key with the longest duration, breaking ties by the lexicographically largest key. The naive traps are sorting the durations and losing the tie-break rule, or forgetting that the first key's duration is measured from 0 rather than from `releaseTimes[0] - releaseTimes[-1]`. One linear scan tracking the best (duration, key) pair is enough.

## Approach

- Initialize the answer to the first key and the best duration to `releaseTimes[0]`, since the first press starts at time 0.
- For each later index `i`, compute `d = releaseTimes[i] - releaseTimes[i-1]`.
- Replace the answer if `d` is strictly larger, or if `d` equals the best duration and `keysPressed[i]` is lexicographically larger than the current answer.
- Return the answer key.

```text
ans = keysPressed[0]
mx = releaseTimes[0]
for i in 1 .. n-1:
    d = releaseTimes[i] - releaseTimes[i-1]
    if d > mx or (d == mx and keysPressed[i] > ans):
        mx = d
        ans = keysPressed[i]
return ans
```

The loop invariant is that after processing index `i`, `(mx, ans)` is the best pair among presses `0..i` under the ordering "larger duration first, then larger key". The base case is the first press. For a new press, either its duration exceeds the current maximum and it wins outright, or it ties and the key comparison decides - exactly the required tie-break. No other press can be better, since the ordering is total and the comparison is applied consistently. `releaseTimes` is strictly increasing, so durations are positive and the difference is well defined.

## Complexity

- **Time:** $O(n)$ - a single pass over the press sequence.
- **Space:** $O(1)$ - just the current best duration and key.

## Edge cases

- The first press is the longest: it is the initial candidate and survives.
- Two presses with equal maximum duration: the lexicographically larger key wins, even if it occurred earlier.
- The same key pressed several times with different durations: each press is compared independently, and the key can win with any of them.
- `n = 2`: a single comparison after the base case.
- Keys are lowercase letters only, so plain character comparison is the required lexicographic order.
- Release times up to $10^9$: differences fit comfortably in standard integer types.
