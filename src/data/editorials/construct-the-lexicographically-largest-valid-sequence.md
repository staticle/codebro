Build an array of length $2n-1$ where 1 appears once and every `i` from 2 to `n` appears twice, exactly `i` positions apart, and return the lexicographically largest such array. With $n \le 20$ there are at most 39 slots. Enumerating permutations of the multiset and filtering is astronomically large - the naive trap. A backtracking search that places the largest feasible value at the leftmost empty slot finds the answer almost immediately, because the search order and the lexicographic order coincide.

## Approach

- `path` has `2n` slots; slot 0 is a sentinel that is never written, and slots `1..2n-1` hold the answer, returned as `path[1:]`.
- `cnt[i]` is the number of copies left: 1 for value 1, 2 for the others. Both copies of `i > 1` are placed at once, so `cnt[i]` is only ever 2 or 0.
- `dfs(u)`: if `u == 2n`, every slot is filled - success.
- If `path[u]` is already occupied (by the second copy of some value), advance to `u+1`.
- Otherwise try values `i` from `n` down to 2: if a copy remains, `u + i < 2n` and `path[u+i] == 0`, place `i` at both slots, recurse, and undo on failure.
- Finally try placing 1 once at `u`.
- Return false if nothing fits, which backtracks to the previous choice.

```text
path = [0] * (2n)
cnt[i] = 2 for i > 1, cnt[1] = 1
dfs(u):
    if u == 2n: return true
    if path[u] != 0: return dfs(u + 1)
    for i = n down to 2:
        if cnt[i] > 0 and u + i < 2n and path[u + i] == 0:
            path[u] = path[u + i] = i; cnt[i] = 0
            if dfs(u + 1): return true
            path[u] = path[u + i] = 0; cnt[i] = 2
    if cnt[1] > 0:
        path[u] = 1; cnt[1] = 0
        if dfs(u + 1): return true
        path[u] = 0; cnt[1] = 1
    return false
dfs(1); return path[1:]
```

Every valid sequence corresponds to a path in this search tree: at the first empty slot it has either a singleton 1 or the first copy of some `i`, whose second copy sits exactly `i` slots later in a still-free slot, and the recursion explores exactly those placements. Conversely, any successful leaf satisfies all constraints by construction - each `i` placed twice at distance `i`, 1 placed once, every slot filled. The DFS always fills the leftmost empty slot and tries values in descending order, so complete sequences are reached in lexicographic descending order; the first success returned is therefore the lexicographically largest valid sequence. Existence is guaranteed, so `dfs(1)` always succeeds.

## Complexity

- **Time:** exponential in the worst case (backtracking), but the distance constraint and the largest-first order prune it heavily; for $n \le 20$ it finishes instantly.
- **Space:** $O(n)$ for `path` and `cnt`, plus $O(n)$ recursion depth.

## Edge cases

- `n = 1`: returns `[1]`; the loop over values never runs.
- `n = 2`: `[2,1,2]`.
- `n = 3`: `[3,1,2,3,2]`.
- `n = 5`: `[5,3,1,4,3,5,2,4,2]`.
- Even `n`: a sequence still exists (guaranteed) and all $2n-1$ slots are filled.
- Slot 0 stays 0 forever and is dropped by `path[1:]`.
