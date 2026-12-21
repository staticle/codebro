Each day every interior element moves by one toward its neighbors - up if it is a strict local minimum, down if it is a strict local maximum - while the two endpoints stay fixed, and the process repeats until nothing changes. With at most 100 elements and values at most 100, the array always settles quickly. The naive trap is updating in place: all comparisons must use the previous day's array, otherwise a change at index $i$ feeds into the test for $i+1$ within the same day and produces a different sequence. The other trap is looping without a termination argument.

## Approach

Keep the current array. Each day, copy it to a snapshot `prev`, then scan the interior: if `prev[i]` is strictly greater than both neighbors, decrement `arr[i]`; if strictly smaller than both, increment it. Set a flag whenever something changes and repeat while the flag is set. Endpoints are never touched because the loop runs from 1 to `len - 2`.

Termination follows from the total variation $TV = \sum |arr[i+1] - arr[i]|$. A strict local maximum decremented by one reduces both adjacent differences by one, and a strict local minimum incremented by one does the same, so every individual change lowers $TV$ by 2. $TV$ is a nonnegative integer bounded initially by $(n-1) \cdot 99$, so only finitely many changes can occur and the loop stops.

```text
changed = true
while changed:
    changed = false
    prev = copy of arr
    for i in 1 .. len(arr) - 2:
        if prev[i] > prev[i-1] and prev[i] > prev[i+1]:
            arr[i] -= 1; changed = true
        if prev[i] < prev[i-1] and prev[i] < prev[i+1]:
            arr[i] += 1; changed = true
return arr
```

Each day applies exactly the rule from the statement: the two conditions are mutually exclusive, comparisons use the snapshot, and the endpoints are skipped. On exit no interior element is a strict extremum of its neighbors, so another day would change nothing - the array is the fixed point the problem asks for. Because the update is deterministic, the simulation reaches exactly that final array, and the total-variation argument guarantees the loop does not run forever.

## Complexity

- **Time:** $O(n \cdot TV) = O(n^2 \cdot \max(arr))$ in the worst case - each day costs $O(n)$ and there are at most $TV/2 = O(n \cdot \max)$ days, under about $5 \cdot 10^3$ for the given limits.
- **Space:** $O(n)$ for the array and its snapshot.

## Edge cases

- Already stable arrays return unchanged after one pass.
- Equal neighbors: the comparisons are strict, so plateaus never move.
- Length 3: only the middle element can change.
- Endpoints are fixed even when they are extreme.
- Alternating peaks and valleys converge over many days, as in `[1,6,3,4,3,5]`.
- Values stay within the original min/max range, since an element only ever moves toward a neighbor.
