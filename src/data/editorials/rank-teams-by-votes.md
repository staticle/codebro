Each voter submits a full ranking of the teams as a string. Teams are ordered by how many first-place votes they got, then second-place votes, and so on down the positions; if two teams are still tied, the alphabet decides. With at most 26 teams and 1000 voters the whole vote matrix is tiny, but the naive traps are ranking by first-place votes alone or by a Borda-style average position - neither reproduces the lexicographic rule.

## The key observation

A team's result is not a single number but the vector $(c_1, c_2, \ldots, c_m)$ where $c_k$ is the number of voters that placed it $k$-th. Two teams are compared at the first position where the counts differ, and the larger count wins - exactly lexicographic comparison of the vectors, descending. The alphabetical rule only applies when the vectors are identical.

## Approach

1. Let $m$ be the number of teams (the length of any vote).
2. For each team, keep an array of $m$ counters. For each vote, for each position $i$, increment the counter of that team at position $i$.
3. Sort the teams by the pair `(count vector, -letter code)` in descending order. Descending on `-letter` means ascending alphabetically.
4. Join the sorted teams into the answer.

The Python reference expresses this as `sorted(cnt, key=lambda c: (cnt[c], -ord(c)), reverse=True)`; other languages use the same tuple comparator.

```text
m = len(votes[0])
cnt = map from team to [0] * m
for vote in votes:
    for i, c in enumerate(vote):
        cnt[c][i] += 1
teams = keys(cnt)
sort teams descending by (cnt[team], -ord(team))
return join(teams)
```

The count vector records precisely the information the ranking rule uses, and lexicographic comparison of two vectors finds the first position where the teams differ - the same position the rule examines - so the sorted order matches the specification. The secondary key makes fully tied teams come out alphabetically, and since team letters are distinct, the order is total and the result unique. Every team that appears in `votes[0]` appears in every vote (by the constraints), so the map holds all teams.

## Complexity

- **Time:** $O(V \cdot M + M^2 \log M)$ with $V$ voters and $M \le 26$ teams - filling the counts, then sorting at most 26 keys whose comparison can scan 26 entries.
- **Space:** $O(M^2)$ for the count vectors.

## Edge cases

- A single voter: the ranking is that vote verbatim.
- Identical votes: the same as one vote.
- Two teams tied in every position's count: alphabetical order decides.
- One team: returns that letter.
- Votes disagreeing only in later positions, as in `["WXYZ", "XYZW"]`: X beats W because both have one first-place vote but X has one second-place vote and W has none.
