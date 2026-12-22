`expeditions[i]` is one expedition record: camp names joined by `->`. Expedition 0 lists every camp known at the start; for later expeditions a camp counts as newly discovered only the first time it is ever seen. Return the index of the expedition with the most discoveries, the smallest index on a tie, or `-1` if nothing new was ever found. Case matters, and a camp can appear twice in one record, so the trap is counting occurrences instead of first sightings - and forgetting that an empty record splits into a single empty name.

## Approach

Keep one hash set of known camps. Seed it from `expeditions[0]`, skipping empty names. Then walk the remaining records in order; for each non-empty camp, insertion into the set reports whether the name was new, and only then is the counter incremented. Update the best answer only on a strict improvement, which automatically keeps the smallest index on ties.

```text
known = {}
for camp in expeditions[0].split("->"):
    if camp != "": known.add(camp)

best = -1
bestCount = 0
for i = 1 .. len(expeditions) - 1:
    count = 0
    for camp in expeditions[i].split("->"):
        if camp != "" and camp not in known:
            known.add(camp)
            count += 1
    if count > bestCount:
        bestCount = count
        best = i
return best
```

At the start of iteration `i` the set contains exactly the camps that appeared in records `0..i-1`, so the membership test succeeds exactly for a genuine first discovery; duplicates inside one record fail the second time and are not counted twice. The recorded maximum is therefore the true maximum, and the strict comparison keeps the earliest expedition attaining it. If no record discovers anything, `best` stays `-1`.

## Complexity

- **Time:** $O(L)$ expected, where $L$ is the total number of characters across all records - each name is split and inserted once.
- **Space:** $O(u)$ for the set, where $u$ is the number of distinct camps.

## Edge cases

- Only one record: there is no later expedition, returns `-1`.
- Empty records: `"".split("->")` yields one empty name, which is skipped.
- Every later camp already known: returns `-1`.
- Two expeditions with the same number of discoveries: the earlier index wins.
- Case differences (`Leet` versus `leet`) are different camps.
