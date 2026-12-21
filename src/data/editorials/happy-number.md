Repeatedly replace a number by the sum of the squares of its digits; a number is happy if this reaches 1 and unhappy if it cycles forever. The naive trap is to loop without remembering where you have been - the sequence does not necessarily grow or shrink monotonically, so a `while n != 1` loop can spin forever. The saving fact is that the state space is finite: for a 32-bit input the first step is at most `10 * 9^2 = 810`, and every later value is smaller still. A deterministic sequence on a finite set must eventually repeat.

## Approach

Keep a set of values already seen. Loop while `n != 1` and `n` is not in the set: record `n`, compute the digit-square sum, and continue from there. When the loop ends, `n == 1` means happy; a repeated value means the sequence entered a cycle that does not contain 1, so it can never reach it.

```text
seen = {}
while n != 1 and n not in seen:
    seen.add(n)
    x = 0
    while n > 0:
        n, d = divmod(n, 10)
        x += d * d
    n = x
return n == 1
```

The process is a deterministic function `f`, so the sequence is `n, f(n), f(f(n)), ...`. If it hits 1, 1 maps to 1 and stays there - happy. If it repeats a value `v`, the sequence from that point repeats exactly, because `f` gives the same next value every time; since `v != 1` (the loop would have stopped), the cycle excludes 1 - unhappy. The finite state space guarantees one of the two happens, and the set detects it. Floyd's tortoise-and-hare finds the same cycle with `O(1)` space by comparing a slow and a fast iterate.

## Complexity

- **Time:** `O(log n)` per digit-square step and a bounded number of distinct states, so effectively `O(log n)` for the given range.
- **Space:** `O(1)` in the bounded sense - the seen set can hold at most a few hundred values for 32-bit input, though the reference uses `O(number of distinct states)`.

## Edge cases

- `n = 1`: the loop is skipped and `true` is returned.
- `n = 2`: enters the `4 -> 16 -> 37 -> 58 -> 89 -> 145 -> 42 -> 20 -> 4` cycle; returns `false`.
- Powers of ten: their first step is 1, so they are happy.
- `n = 7`: happy, via `49 -> 97 -> 130 -> 10 -> 1`.
