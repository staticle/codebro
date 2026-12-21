Every key-card use is a `(name, time)` pair, and a worker gets an alert when three or more of their uses fall inside a one-hour period. Times are `"HH:MM"` strings from a single day, and the output is the sorted list of alerted names. The naive traps are a sliding window over the raw event list, which mixes different people together, or comparing every pair of uses; grouping by name and sorting each group reduces the test to three consecutive uses.

## Approach

- Group the times by name in a map, converting `"HH:MM"` to minutes since midnight: `HH * 60 + MM`.
- For each name with at least three uses, sort its times.
- Slide a window of three consecutive uses: if `ts[i + 2] - ts[i] <= 60`, the name is alerted; record it once and stop scanning it.
- Sort the alerted names alphabetically and return them.

```text
d = map name -> []
for name, t in zip(keyName, keyTime):
    d[name].append(int(t[0:2]) * 60 + int(t[3:5]))
ans = []
for name, ts in d:
    if len(ts) < 3:
        continue
    sort(ts)
    for i in 0 .. len(ts) - 3:
        if ts[i + 2] - ts[i] <= 60:
            ans.append(name)
            break
sort(ans)
return ans
```

Three uses lie within a one-hour period exactly when the span between the first and last is at most 60 minutes; the comparison is `<= 60` because `"10:00"` to `"11:00"` counts as within one hour. Checking only consecutive triples in sorted order is sufficient: if any triple fits in a window, the earliest use of that triple and the next two uses after it in sorted order lie between the earliest and latest of the window, so that consecutive triple fits too. Conversely, a consecutive triple with span at most 60 is itself a valid triple. Hence the test marks exactly the workers who should be alerted.

## Complexity

- **Time:** `O(N log N)` - converting and grouping is linear; sorting each name's times and the final answer dominates. `N` is the number of key-card uses.
- **Space:** `O(N)` for the grouped times and the output.

## Edge cases

- A worker with fewer than three uses can never be alerted.
- A triple spanning exactly 60 minutes alerts; 61 minutes does not.
- Times arrive unsorted, so sorting each group is mandatory.
- The same minute can appear for different names; grouping keeps them apart.
- All times are from a single day, so no midnight wrap-around needs to be considered.
