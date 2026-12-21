Given a string of at most 100 lowercase letters, you may repeatedly pick an index and delete the nearest equal character on its left or right. The question is how short the string can get. Simulating operations is the naive trap - the order barely matters once you see what an operation can and cannot delete.

## The key observation

An operation deletes an occurrence of `s[i]` other than `s[i]` itself. So a character can be deleted only while another copy of the same letter exists. The last copy of each distinct letter can never be deleted, and every other copy can be: keep one designated survivor per letter and repeatedly delete the others.

## Approach

Count distinct characters - `len(set(s))` in Python, a hash set elsewhere, or a boolean array of 26 in the C solution. The bound `n <= 100` would make simulating operations feasible, but it is unnecessary: the answer depends only on which letters occur, not on their positions or counts.

```text
seen = empty set
for c in s:
    seen.add(c)
return size(seen)
```

Lower bound: if a letter occurs at least once, at least one copy always remains, because deleting the final copy would require another equal character to delete it against, and distinct letters never delete each other. Upper bound: designate one copy of each letter as the survivor. For any other copy, invoke the operation at its own index and choose a side where an equal character exists; the nearest equal character is deleted and the count of that letter drops by one. Repeating leaves exactly one copy per distinct letter. Hence the minimum length equals the number of distinct letters.

## Complexity

- **Time:** $O(n)$ to scan the string.
- **Space:** $O(1)$ - at most 26 entries (or $O(\min(n, 26))$).

## Edge cases

- All distinct (`"abcd"`): nothing can be deleted, answer 4.
- All equal (`"aaaa"`): reduce to one, answer 1.
- Single character: answer 1.
- Pairs (`"aabb"`): answer 2, one survivor per letter.
- Letters far apart still pair up - the operation only needs some equal character on one side, not adjacency.
- `"baadccab"`: distinct letters a, b, c, d, answer 4.
