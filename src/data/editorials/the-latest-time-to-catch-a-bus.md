Buses depart at the times in `buses` (unsorted, all unique), each holding at most `capacity` passengers, and passengers arrive at the times in `passengers` (unsorted, all unique). Return the latest time you may arrive to still catch a bus, knowing you cannot arrive exactly when another passenger does. Times reach `10^9`, so scanning candidate times or simulating minute by minute is impossible; the naive trap is also to reason only about the first bus, when what decides your fate is how the last bus fills.

## The key observation

Process the buses chronologically, boarding the earliest waiting passengers, exactly as the station works. After the last bus departs we know two things: whether it still had a free seat, and which passenger took its final seat (if it filled). If the last bus had room, arriving exactly at its departure is best - the only reason that time could be unavailable is another passenger already standing there, which the backward scan handles. If it was full, you must arrive strictly before the passenger who took the last seat, and also avoid every earlier passenger's arrival time, so walk backwards from that time past consecutive occupied minutes.

## Approach

- Sort `buses` and `passengers`.
- Let `j` be the index of the next passenger to board. For each bus time `t` in order, board up to `capacity` passengers with `passengers[j] <= t`.
- After the loop, `j` has advanced past everyone who boarded and `c` is the last bus's remaining capacity.
- Set `j -= 1` (the last passenger who boarded) and choose the starting candidate: the last bus time if `c > 0`, else `passengers[j]`.
- While the candidate equals `passengers[j]`, decrement the candidate and `j`.
- Return the candidate.

```text
buses.sort()
passengers.sort()
j = 0
for t in buses:
    c = capacity
    while c > 0 and j < len(passengers) and passengers[j] <= t:
        c -= 1
        j += 1

j -= 1
ans = buses[-1] if c > 0 else passengers[j]
while j >= 0 and passengers[j] == ans:
    ans -= 1
    j -= 1
return ans
```

The boarding simulation is deterministic and greedy: at each bus the earliest arrivals board first, so it reproduces exactly who is on which bus. If the last bus has a free seat, any arrival up to its departure boards, and its departure is the largest such time once passenger collisions are removed. If it is full, the last boarded passenger arrived at `passengers[j]`; any arrival at or after that time either collides with them or is too late, while any earlier time free of passengers displaces them and takes the seat. The backward scan finds the largest such free time, so the answer is the latest feasible arrival.

## Complexity

- **Time:** `O(n log n + m log m)` for the sorts, then `O(n + m)` for the simulation and scan.
- **Space:** `O(1)` beyond the input arrays (or `O(n + m)` if the sorts are not in place).

## Edge cases

- Last bus has spare capacity: the answer is its departure time, or just before it if a passenger arrived exactly then.
- Last bus is full: the answer walks back from the final boarded passenger.
- Consecutive passenger arrivals: the scan skips all of them, not just one.
- Passengers arriving after the last bus: they never board and do not affect the answer.
- Capacity larger than the passenger count: the last bus always has room.
- Unsorted inputs: sorting first is essential; the departure times are not given in order.
