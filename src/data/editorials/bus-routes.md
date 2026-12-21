You start at a bus stop `source`, want to reach `target`, and each bus route is a cycle of stops that a single bus repeats forever. Riding one bus lets you get off at any stop it serves, so the cost to minimize is the number of buses taken. There are at most 500 routes and 10^5 stops in total, with stop numbers up to 10^6, so arrays indexed by stop value are wasteful and a stop-to-stop graph is the naive trap: connecting every pair within a route costs the square of the route length, up to 10^10 edges overall. The right graph is bipartite - stops connect to the buses that serve them - and BFS on it counts rides directly.

## Approach

1. If `source == target`, return `0` - no bus is needed.
2. Build a map from each stop to the list of route indices that contain it.
3. If either `source` or `target` appears in no route, return `-1`.
4. Run BFS from `source` with a queue of `(stop, buses_taken)`, a set of visited stops and a set of visited buses.
5. Pop a stop; if it is `target`, return `buses_taken`. For each bus at that stop not yet ridden, mark the bus visited and enqueue every stop on its route not yet visited, with `buses_taken + 1`.
6. If the queue empties, return `-1`.

```text
if source == target: return 0
stop_to_buses = map stop -> list of route indices
for i, route in routes:
    for stop in route:
        stop_to_buses[stop].append(i)
if source not in stop_to_buses or target not in stop_to_buses:
    return -1

q = queue with (source, 0)
seen_stops = {source}
seen_buses = {}
while q not empty:
    stop, taken = q.pop_front()
    if stop == target: return taken
    for bus in stop_to_buses[stop]:
        if bus in seen_buses: continue
        seen_buses.add(bus)
        for next_stop in routes[bus]:
            if next_stop not in seen_stops:
                seen_stops.add(next_stop)
                q.push_back((next_stop, taken + 1))
return -1
```

## Correctness

BFS explores states in non-decreasing order of buses taken. Enqueuing a stop from a bus assigns it `taken + 1`, the count after riding that bus, and the first assignment is the minimum because any later route to it would need at least as many rides. A bus never needs to be ridden twice: once taken, all its stops are already reachable at that count or better, so marking buses visited loses nothing. Therefore when `target` is popped, its count is the minimum number of buses, and if BFS exhausts all reachable stops, no route exists and `-1` is correct. The initial `source == target` check covers the zero-ride case, which BFS would otherwise miss.

## Complexity

- **Time:** `O(S)` where `S = sum(routes[i].length)` - building the map touches each stop once, and BFS inspects each stop and each bus at most once, scanning a bus's route only when the bus is first ridden.
- **Space:** `O(S)` for the stop-to-bus map, the visited sets and the queue.

## Edge cases

- `source == target`: answer `0`, even if the stop is served by no bus.
- `source` or `target` absent from every route: `-1`.
- `target` on the same route as `source`: `1`.
- Several routes sharing stops: BFS can switch buses there.
- A route with a single stop: contributes a stop that maps to one bus.
- Disconnected groups of routes: `-1` when no path exists.
