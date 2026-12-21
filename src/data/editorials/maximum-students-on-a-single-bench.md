Students are given as `[student_id, bench_id]` pairs, and we need the largest number of distinct students sharing one bench. The trap is counting rows: the same student can appear several times on the same bench, and those repeats must collapse. Ids are at most 100 and there are at most 100 rows, so any deduplicating structure is easily fast enough.

## Approach

- Keep a map from bench id to the set of student ids seen on it.
- For each pair, insert the student into that bench's set.
- The answer is the largest set size, or `0` when no students are present.

```text
benches = empty map from bench id to set of student ids
for [student, bench] in students:
    benches[bench].add(student)
ans = 0
for members in benches.values:
    ans = max(ans, len(members))
return ans
```

Each input row is inserted into the set of its bench, so a set contains exactly the distinct students that appear on that bench at least once - duplicates collapse by set semantics and no student from another bench can leak in. The maximum set size over benches is therefore exactly the largest number of unique students on a single bench, and an empty input yields an empty map and `0`.

## Complexity

- **Time:** `O(n)` expected - one hash insertion per row, then a pass over the sets.
- **Space:** `O(n)` - at most one entry per row across all sets.

## Edge cases

- Empty input: the map is empty, returns `0`.
- The same `[student, bench]` pair repeated: counted once.
- One student on several benches: they belong to several sets, counted once per bench.
- Many students on one bench with ids far apart: sets handle sparse ids.
- A single row: returns `1`.
- Benches with no students simply do not appear in the map.
