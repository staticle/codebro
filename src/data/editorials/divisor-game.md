Alice and Bob alternately replace `n` by `n - x`, where `x` is a proper divisor of `n`; whoever cannot move loses. Decide whether Alice wins with optimal play, for `n` up to 1000. The naive trap is to implement the full minimax over divisors: it is correct but `O(n^2)` work for a game that has a closed form.

## The key observation

Only the parity of `n` matters. From an even `n`, `x = 1` is always legal and leaves an odd number. From an odd `n`, every proper divisor `x` is odd - an even number cannot divide an odd one - so `n - x` is even. And `n = 1` is terminal.

## Approach

- If `n` is even, return true; otherwise return false.

The parity rule is the closed form of the minimax recurrence `win(n) = any(not win(n - x) for x | n, 0 < x < n)`, which would otherwise enumerate every divisor at every position.

```text
return n % 2 == 0
```

Prove by induction that even positions are winning and odd positions losing. `n = 1` is odd with no legal move, so it is losing. For even `n > 1`, subtract 1: the opponent faces `n - 1`, which is odd and losing by induction - so even is winning. For odd `n > 1`, every legal `x` is odd, so `n - x` is even, a winning position for the opponent; every move leads to a loss, so odd is losing. Hence Alice wins exactly when `n` is even.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: false - Alice has no legal move.
- `n = 2`: true - choose 1 and Bob is stuck.
- `n = 3`: false - only 1 is available, leaving 2 to Bob.
- `n = 4`: true - choose 1, leaving the losing 3.
- Any even `n` up to 1000: true.
