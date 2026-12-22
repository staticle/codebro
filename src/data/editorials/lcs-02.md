There are `2N` problems, each with a topic type, and `N` users each take a different problem. Minimize the number of topic types covered by the chosen problems. With up to $10^5$ problems the trap is modelling the assignment of users; it is irrelevant - only the frequency of each type matters, and the goal is to cover `N` problems using as few types as possible.

## The key observation

If a type with frequency 5 is left out while a type with frequency 2 is used, swapping them covers at least as many problems with the same number of types. So the optimal choice takes types in decreasing order of frequency, as many as needed until `N` problems are covered. The number of types used is then the answer.

## Approach

Count the frequencies, sort them descending, and subtract from `need = len(questions) / 2` until nothing is left.

```text
count = frequencies of questions
counts = values of count sorted descending
need = len(questions) / 2
types = 0
for c in counts:
    if need <= 0: break
    types += 1
    need -= c
return types
```

After the loop `types` types can supply at least `N` problems (the sum of their counts is at least `N`, and problems within a type are interchangeable), and every type used was necessary: with `types - 1` of the largest groups the total is below `N`, so fewer types cannot cover `N` problems. That is exactly the exchange argument above, so the greedy count is optimal. With values bounded by 1000 a counting array replaces the sort.

## Complexity

- **Time:** $O(n + k \log k)$ with $k$ distinct types ($O(n + k)$ with a counting array).
- **Space:** $O(k)$ for the counts.

## Edge cases

- One type only: answer 1.
- All problems of distinct types: answer `N`, since each type contributes one problem.
- `N = 1` (only two problems): answer 1 if they share a type, else 2.
- Huge groups: one type can cover all users, answer 1.
- Values are bounded by 1000, so a fixed array of size 1001 is safe.
