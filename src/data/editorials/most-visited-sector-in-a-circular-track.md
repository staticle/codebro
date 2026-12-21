A circular track has sectors `1..n`, and you move through them in increasing order, wrapping from `n` to `1`. The marathon is a continuous walk that starts at `rounds[0]` and passes through each `rounds[i]` in order, ending at `rounds[-1]`. Return the sectors visited the most times, sorted ascending.

The naive approach simulates the walk sector by sector and counts visits - fine for $n, m \le 100$, but noisy and easy to get wrong at round boundaries (is the endpoint of one round the start of the next counted twice?). The structure is much simpler than the simulation suggests.

## The key observation

Every complete lap of the track adds exactly one visit to every sector, so full laps never change *which* sectors are the most visited. What remains is the final partial arc from the starting sector `rounds[0]` to the ending sector `rounds[-1]`, walked in increasing order (wrapping). That arc is visited one more time than the rest of the track, and it is exactly the answer. The intermediate rounds only decide how many full laps happen; they cannot change the winner.

## Approach

1. If `rounds[0] <= rounds[-1]`, the final arc does not wrap: return `[rounds[0], ..., rounds[-1]]`.
2. Otherwise it wraps: return `[1, ..., rounds[-1]]` followed by `[rounds[0], ..., n]`.

```text
m = rounds.length - 1
ans = []
if rounds[0] <= rounds[m]:
    for i in rounds[0] .. rounds[m]:
        ans.push(i)
else:
    for i in 1 .. rounds[m]:
        ans.push(i)
    for i in rounds[0] .. n:
        ans.push(i)
return ans
```

The first branch is already ascending. In the second branch, both ranges are ascending and the first range ends below the second range's start, so the concatenation is ascending too - no explicit sort is needed.

Let the walk make $F$ full laps plus a final arc $A$ from start to end. Every sector receives $F$ visits from the full laps, sectors in $A$ receive one more, and sectors outside $A$ receive nothing more. So the maximum is $F+1$, attained exactly by $A$. For `start <= end`, $A = [start..end]$; for `start > end`, $A = [start..n] \cup [1..end]$, which is the concatenation above. The simulation is thus unnecessary - the counts differ by at most one, and the extra visit is precisely the final arc.

## Complexity

- **Time:** $O(n)$ - at most $n$ sectors are appended.
- **Space:** $O(1)$ extra beyond the returned array (which holds at most $n$ values).

## Edge cases

- Start equals end: returns just that sector. This can happen when `rounds[0] == rounds[-1]` even though consecutive entries always differ - the walk completed whole laps plus one extra visit to that sector.
- Two rounds only: the arc from `rounds[0]` to `rounds[1]`.
- `n = 2`: the wrap branch returns `[1]` then `[start..2]`, which is still sorted.
- The example `[1,3,1,2]` with `n = 4`: start 1, end 2, no wrap, returns `[1,2]`.
- `[1,3,5,7]` with `n = 7`: returns the whole track - every sector is visited once, so all tie.
