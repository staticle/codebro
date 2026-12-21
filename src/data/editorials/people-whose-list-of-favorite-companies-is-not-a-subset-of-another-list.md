Each person has a list of favorite companies. Return, in increasing order, the indices of people whose list is **not** a subset of any other person's list. With up to 100 people and up to 500 companies each, the trap is comparing raw string lists with nested membership loops (`all(c in other for c in mine)`), which is slow and easy to get wrong. A second, subtler trap is forgetting `i != j`: a set is always a subset of itself, so without excluding the same person every index would be filtered out and the answer would always be empty.

## The key observation

Subset testing is set containment, and set containment on interned integers is a single bitwise operation: `A` is a subset of `B` iff `A & B == A`. So map each distinct company name to an integer id once, represent each person's list as a set of ids, and the expensive string comparisons disappear.

## Approach

- Walk all favorite lists and intern company names in a dictionary, assigning a fresh id on first sight.
- Build `nums[i]`, the set of ids for person `i` (the input list has distinct companies, so the set has the same size).
- For each `i`, check every `j != i`: if `nums[i] & nums[j] == nums[i]`, person `i`'s list is contained in `j`'s, so `i` is dropped.
- Append `i` when no such `j` exists.

```text
id = {}
nums = [empty set for each person]
for i, list in enumerate(favoriteCompanies):
    for company in list:
        if company not in id:
            id[company] = len(id)
        nums[i].add(id[company])

ans = []
for i = 0 .. n-1:
    if not any(i != j and (nums[i] & nums[j]) == nums[i] for j in 0 .. n-1):
        ans.append(i)
return ans
```

Interning is injective on distinct names, so set operations on ids mirror set operations on the original names exactly. The test `nums[i] & nums[j] == nums[i]` holds iff every company of `i` belongs to `j`, which is the definition of `i`'s list being a subset of `j`'s. Person `i` is kept exactly when no *other* person contains them, and since `i` is scanned in increasing order the output is already sorted. The constraints guarantee all lists are distinct, so for `i != j` any containment found is proper.

## Complexity

- **Time:** $O(C)$ to intern all names, plus $O(n^2 L)$ for the pairwise set intersections in the worst case, with $n \le 100$ and $L \le 500$.
- **Space:** $O(C + nL)$ for the id map and the id sets.

## Edge cases

- All lists are singletons and distinct: every person is kept.
- A person contained in several others: dropped once, by the `any`.
- Only one person: no other list exists, so index 0 is kept.
- The `i != j` guard is essential even though all lists are distinct - each set is a subset of itself.
- At least one maximal list always survives, so the answer is never empty.
