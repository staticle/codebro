A row of dominoes has some pushed left (`L`), some pushed right (`R`) and some standing (`.`), and every second each falling domino pushes its neighbor in its direction; a domino hit from both sides at once stays upright. We need the final state for up to `10^5` dominoes. The trap is simulating second by second with a full rescan of the string: a long run such as `R....L` takes `O(n)` rounds, giving `O(n^2)`. A single left-to-right pass is also wrong, because an `L` later in the string can affect positions before it.

## The key observation

Each domino falls in the direction of the first force that reaches it, and stays upright if two forces reach it at the same time. That is exactly a multi-source BFS where the sources are the initially pushed dominoes at time `0`, edges are the two neighbors, and we record for each cell both its first arrival time and how many forces arrived at that time.

## Approach

- Initialize a queue with every non-`.` index, `time[i] = 0`, and `force[i] = [dominoes[i]]`.
- While the queue is not empty, pop `i`. Proceed only if `force[i]` holds exactly one direction `f`.
- Set `ans[i] = f`, and let `j` be `i - 1` for `L` or `i + 1` for `R`.
- If `j` is in bounds: if `time[j] == -1`, enqueue `j`, set `time[j] = time[i] + 1` and append `f`; if `time[j] == time[i] + 1`, append `f` (a tie).
- Dominoes still `.` in `ans` at the end were balanced.

```text
q = deque()
time = [-1] * n
force = [ [] for each index ]
for i, f in dominoes:
    if f != '.':
        q.push(i); time[i] = 0; force[i].append(f)

ans = ['.'] * n
while q not empty:
    i = q.popleft()
    if len(force[i]) != 1:
        continue
    f = force[i][0]
    ans[i] = f
    j = i - 1 if f == 'L' else i + 1
    if 0 <= j < n:
        if time[j] == -1:
            q.push(j); time[j] = time[i] + 1; force[j].append(f)
        elif time[j] == time[i] + 1:
            force[j].append(f)
return join(ans)
```

The BFS time of a cell is the number of seconds until the nearest push reaches it, since all sources start together and each edge costs one second. A cell with a single force at that time falls in that direction, exactly like the physical process; a cell receiving a second force at the same time gets two entries and stays upright, and it propagates nothing. A force arriving later is ignored, matching a domino that has already fallen or is balanced. Hence the final characters match the simultaneous simulation.

## Complexity

- **Time:** `O(n)` - each index is enqueued once and examines one neighbor.
- **Space:** `O(n)` for the queue, times and force lists.

## Edge cases

- No initial pushes: the string is unchanged.
- `RR.L`: the dot receives `R` from the left and `L` from the right at the same time, so it stays upright.
- `R...L` with an odd gap: the middle stays upright, `RR.LL`.
- `R..L` with an even gap: `RRLL`.
- Leading dots before an `L` all become `L`; trailing dots after an `R` all become `R`.
- A single character returns itself.
