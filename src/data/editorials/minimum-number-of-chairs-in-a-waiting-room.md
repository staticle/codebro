People enter and leave a waiting room; a chair freed by a leaving person can be reused by a later arrival. We need the smallest number of chairs that never leaves an arrival without a seat - that is the maximum number of people present at any moment. The string has at most 50 characters, so a simple simulation suffices; the traps are returning the final occupancy, the total number of arrivals, or forgetting that a leave frees a chair for reuse.

## Approach

- `cnt` is the number of chairs allocated so far, `left` the number of currently free chairs.
- On `E`: reuse a free chair if there is one, otherwise allocate a new one.
- On `L`: one more chair becomes free.

```text
cnt = 0
left = 0
for c in s:
    if c == 'E':
        if left > 0:
            left -= 1
        else:
            cnt += 1
    else:
        left += 1
return cnt
```

This is the classic maximum-overlap sweep. After each prefix, if `occ` is the number of people in the room, then `left = cnt - occ`: every person occupies a distinct chair, and every free chair was allocated at some point (the sequence is valid, so a departure only happens when someone is present). An arrival needs a new chair exactly when `occ` reaches a new maximum, so `cnt` ends as the maximum occupancy over all prefixes. That many chairs are necessary, since that many people were present simultaneously, and sufficient, since chairs are never destroyed - at the peak everyone had one. Hence the final `cnt` is the minimum.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)`.

## Edge cases

- All `E`: the answer is `n`.
- Alternating `EL`: the answer is 1.
- `ELELEEL`: the answer is 2, the peak at the sixth event.
- `ELEELEELLL`: the answer is 3.
- A departure always frees a chair; the valid-sequence guarantee rules out `L` on an empty room.
