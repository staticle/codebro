Cars sit at increasing positions with arbitrary speeds; a faster car behind eventually hits the car or fleet ahead and merges, taking the slower speed. For each car we need the time of its first collision with the next fleet, or -1. Checking every car against every car ahead is `O(n^2)`, and naively choosing the next car is wrong because that car may merge into a slower fleet first.

## The key observation

Process cars from right to left. When handling car `i`, every car to its right has already been analyzed, including when it merges. A car `j` ahead of `i` is a useful target only if `i` is faster than `j` and `i` arrives before `j` itself merges; otherwise `j` disappears into a fleet, and `i`'s real target is whatever `j` merged into. That is exactly a stack discipline: keep the candidate cars, pop the ones that can never be `i`'s first collision, and the first survivor gives the answer.

## Approach

Keep a stack of indices, nearest on top, and `answer = [-1] * n`. For `i` from `n-1` down to 0:

- While the stack is non-empty, let `j` be the top.
- If `speed[i] > speed[j]`, compute `t = (pos[j] - pos[i]) / (speed[i] - speed[j])`. If `answer[j] == -1` (car `j` never merges) or `t <= answer[j]` (car `i` reaches `j` before `j` merges), set `answer[i] = t` and stop.
- Otherwise pop `j` and repeat.
- Push `i`.

```text
answer = [-1] * n; stack = []
for i = n-1 down to 0:
    while stack is not empty:
        j = stack.top
        if speed[i] > speed[j]:
            t = (pos[j] - pos[i]) / (speed[i] - speed[j])
            if answer[j] == -1 or t <= answer[j]:
                answer[i] = t
                break
        stack.pop()
    stack.push(i)
return answer
```

By induction from the right, `answer[j]` is already correct for every `j > i`. If `speed[i] <= speed[j]`, car `i` cannot close the gap while `j` keeps its speed, and after `j` merges the fleet is no faster than `j`, so `j` is never `i`'s first collision - and popping loses nothing, because the car `j` merges into is still on the stack and is evaluated next. If `t > answer[j]`, `j` merges before `i` could reach it, so the encounter happens with a later fleet - pop for the same reason. The first `j` that survives with `t <= answer[j]` (or never merges) is the nearest fleet `i` actually meets, and `t` is exactly that meeting time. Each index is pushed and popped at most once.

## Complexity

- **Time:** `O(n)` amortized - each car enters and leaves the stack once.
- **Space:** `O(n)` for the stack and the answer.

## Edge cases

- The last car has nobody ahead: -1.
- All speeds equal with no mergers: all -1.
- A slow car ahead blocks several faster cars: each reports its own collision time with the resulting fleet.
- A faster car ahead of a slower one: the pair never collides, so -1 unless a merger changes things.
- A car catching a car that itself merges first: handled by the `t > answer[j]` pop.
- Chains of mergers: times are computed against the fleet's current representative, so they can differ per car, as in the second example.
