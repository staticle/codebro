We have two strings over `L`, `R`, `X`, and the allowed moves are `XL -> LX` and `RX -> XR`. We must decide whether `start` can become `result`. Reading the moves carefully matters: `XL -> LX` moves an `L` one place left, and `RX -> XR` moves an `R` one place right. The naive trap is to try simulating moves, or to only check that both strings have the same multiset of characters - `"X"` and `"L"` have different multisets, but `"LXX"` and `"XXL"` have the same one and are still not reachable, because an `L` can never move right.

## The key observation

`X` is the only character that moves relative to the others: deleting every `X` leaves a sequence of `L`s and `R`s whose order never changes, since a move swaps an `X` with an adjacent letter without changing the relative order of the letters. Moreover an `L` only drifts left and an `R` only drifts right, so matching letters must satisfy those directional constraints.

## Approach

- Use two pointers `i` and `j`, one per string, both skipping over `X`.
- If both pointers run off the end, return true.
- If only one does, or the non-`X` characters differ, return false.
- If the character is `L` and `i < j`, return false: the `L` would have to move right, which no move allows.
- If the character is `R` and `i > j`, return false: the `R` would have to move left.
- Otherwise advance both pointers and repeat.

```text
i = 0; j = 0
loop:
    while i < n and start[i] == 'X': i += 1
    while j < n and result[j] == 'X': j += 1
    if i == n and j == n: return true
    if i == n or j == n or start[i] != result[j]: return false
    if start[i] == 'L' and i < j: return false
    if start[i] == 'R' and i > j: return false
    i += 1; j += 1
```

The invariant is that all non-`X` characters matched so far are in the same order and satisfy their direction constraints, and unmatched `X`s can be ignored because they never block a move - an `L` can slide left through any run of `X`s, and an `R` right. Matching the `m`-th non-`X` character pairs them by rank, which is necessary because rank order is invariant. If every pair matches and the constraints hold, the `X`s can be rearranged to realize the transformation: move each `L` left to its target and each `R` right to its target. If a constraint fails or the sequences differ, no sequence of moves can fix it.

## Complexity

- **Time:** `O(n)` - each pointer moves forward through the strings once.
- **Space:** `O(1)`.

## Edge cases

- `start = "X"`, `result = "L"`: non-`X` characters differ, returns false.
- Identical strings: every pair matches at equal indices, returns true.
- `"RXXLRXRXL"` to `"XRLXXRRLX"`: reachable, returns true.
- Extra `X`s at the end of one string: one pointer finishes early, returns false.
- Only `X`s in both: both pointers exhaust, returns true.
- An `L` in `start` already left of its match is fine (`i > j`), but an `L` right of it (`i < j`) is rejected.
