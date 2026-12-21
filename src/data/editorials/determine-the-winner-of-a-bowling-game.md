Two players each roll `n` turns of at most 10 pins. A turn is worth double if either of the previous two turns was a strike (10 pins), and the higher total wins - return `1`, `2`, or `0` for a tie. The trap is implementing real bowling, where a strike's bonus applies to the next two balls cumulatively; the problem defines a much simpler rule, and mixing the two gives wrong scores. With `n <= 1000` a single pass per player is all that is needed.

## The key observation

The multiplier of turn `i` depends only on the raw pin counts at `i-1` and `i-2` - not on the accumulated score, and not on whether an earlier strike's bonus was already consumed. So each player can be scored independently in one left-to-right pass, with no state beyond the array itself.

## Approach

Write a helper `f(arr)` that sums `x_i * k_i`, where `k_i = 2` if `i >= 1 and arr[i-1] == 10`, or `i >= 2 and arr[i-2] == 10`, else `1`. The two guards handle the boundaries: turn 0 can never be doubled, and turn 1 can only look at turn 0. Score both players and compare.

```text
f(arr):
    s = 0
    for i, x in enumerate(arr):
        if (i >= 1 and arr[i-1] == 10) or (i >= 2 and arr[i-2] == 10):
            s += 2 * x
        else:
            s += x
    return s

a = f(player1), b = f(player2)
return 1 if a > b else (2 if b > a else 0)
```

The score definition is a sum of independent per-turn values, and `f` computes exactly that sum: for each turn it applies the double exactly when one of the two preceding turns was a strike, and adds the result. Since both players' scores come from the same function applied to their own arrays, comparing the totals classifies the outcome as the problem specifies.

## Complexity

- **Time:** `O(n)` - one pass over each array.
- **Space:** `O(1)` extra.

## Edge cases

- `n = 1`: no turn can be doubled.
- All strikes: turns are doubled from index 2 on, giving `2, 4, 6, ...`.
- A strike followed by a non-strike: the next turn is still doubled, because the strike two turns back counts too.
- Zeros everywhere: both scores `0`, a tie.
- Equal totals: return `0`.
- `n = 2` with a first-turn strike: the second turn is doubled.
