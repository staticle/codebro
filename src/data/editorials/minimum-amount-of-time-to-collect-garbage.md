Three trucks, one per garbage type (`M`, `P`, `G`), each starts at house 0 and visits houses in order - though not necessarily all of them - and only one truck may move or pick at a time. Picking one unit costs 1 minute and moving from house `i` to `i+1` costs `travel[i]`. Minimize the total. The pickup cost is fixed, so only driving is worth optimizing, and the naive trap is simulating the trucks' schedules: the order of dispatch does not matter because the total is a sum of independent route times.

## The key observation

Every unit of garbage must be picked exactly once, so the pickup time is always the total number of garbage characters. A truck responsible for type `c` must drive to the last house containing `c` and no further; driving there costs the prefix sum of `travel` up to that house. Since the trucks can run one after another, the answer is the total garbage plus, for each type, the travel prefix to its last occurrence.

## Approach

- Scan `garbage` once: add each string's length to `ans`, and record `last[c] = i` for every character `c`.
- Accumulate `ts` over `travel`: for `i` from 1 to n-1, `ts += travel[i-1]` is the time from house 0 to house `i`.
- Whenever a type's last occurrence equals `i`, add `ts` to the answer.
- Types that never appear contribute nothing.

```text
last = {}
ans = 0
for i, s in garbage:
    ans += len(s)
    for c in s:
        last[c] = i
ts = 0
for i = 1 to len(travel):
    ts += travel[i-1]
    for j in last.values():
        if j == i:
            ans += ts
return ans
```

For each type `c`, any valid schedule must reach house `last[c]`, costing the full travel prefix to that house, and driving further is useless; so its route costs exactly that prefix. Dispatching the three trucks sequentially realizes the sum, and the one-truck-at-a-time rule adds nothing because the total is a sum of independent route times. Pickup time is unavoidable and counted once per unit. The computed value is therefore both a lower bound and achievable - the minimum.

## Complexity

- **Time:** `O(n + total characters)` - each house and each garbage unit is scanned a constant number of times.
- **Space:** `O(1)` extra - a map with at most three keys.

## Edge cases

- A type absent from every house: no truck needed, no travel added.
- All garbage at house 0: no travel at all; the answer is the total character count.
- Only one type present: one truck drives to its last house.
- The travel prefix must be accumulated before checking occurrences at `i`, since `i` is 1-based over `travel`.
- Repeated letters inside a house: every unit counts, so use the string length rather than distinct characters.
