`n` friends sit in a circle numbered `1..n` clockwise. Starting at friend `1`, count `k` friends clockwise (wrapping, counting the start), the last counted friend leaves, and counting resumes with the next friend clockwise. Repeat until one friend remains. With `n <= 500`, the obvious simulation with a list or queue passes comfortably, but it does `O(nk)` work and the intended follow-up asks for linear time and constant space. The structure that unlocks that is a relabeling argument: after one elimination the situation is the *same game with one fewer player*, just shifted.

## The key observation

Let `J(n)` be the winner's 1-indexed position when the game starts at position 1. The first friend eliminated is at 0-indexed offset `(k - 1) mod n`, and counting restarts at offset `k mod n`. If we relabel the remaining `n - 1` friends starting from that restart point as `1 .. n-1`, the game on them is exactly the same problem, so their winner is `J(n - 1)`. Mapping that back to the original labels only requires shifting by `k`:

$$J(n) = (J(n - 1) + k) \bmod n$$

with `J(1) = 1` (with the convention that a result of `0` means `n`). This is the Josephus recurrence.

## Approach

The reference implements the recurrence directly and recursively:

1. If `n == 1`, return `1`.
2. Otherwise recurse to get the winner among `n - 1` friends.
3. Shift by `k` modulo `n` and map `0` to `n`.

```text
winner(n, k):
    if n == 1: return 1
    ans = (k + winner(n - 1, k)) % n
    return n if ans == 0 else ans
```

Induction on `n` gives correctness. For `n = 1` the single friend trivially wins. For `n > 1`, the first elimination leaves `n - 1` friends playing the identical game from the next clockwise friend; by hypothesis the recursive call names the right winner relative to that starting point. The clockwise distance from the original start to that winner is the recursive position plus the `k` steps consumed by the elimination, modulo `n`, which is exactly the shift the code applies. The `0 -> n` mapping handles the wrap in 1-indexed terms, since remainder `0` denotes the `n`-th friend.

The recursion is `O(n)` deep. The follow-up can be satisfied by unfolding it into a loop from `n = 1` upward, keeping one running value - that version uses `O(1)` space.

## Complexity

- **Time:** `O(n)` - one constant-time step per value from `1` to `n`.
- **Space:** `O(n)` for the call stack in the reference; `O(1)` if the recurrence is evaluated iteratively.

## Edge cases

- `n = 1`: returns `1` immediately, regardless of `k`.
- `k = 1`: friends leave in order `1, 2, ...`, so the answer is `n`.
- `k` a multiple of the current circle size: the eliminations wrap exactly onto the starting friend, handled by the modulo and the `0 -> n` mapping.
- `k = n`: the count wraps fully once; the recurrence still applies since it only uses `k mod n` implicitly.
