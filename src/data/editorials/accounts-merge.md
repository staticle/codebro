A list of accounts is given, each starting with a person's name followed by email addresses. Two accounts belong to the same person whenever they share at least one email - and this relation chains: A shares with B, B with C, so all three merge even if A and C have no email in common. Two accounts with the same name may still be different people. The output must list, for each merged person, the name followed by all their emails in sorted order, in any account order. The naive traps are grouping by name, which merges strangers, and repeatedly merging lists pairwise, which is error-prone and quadratic.

## The key observation

This is a connected-components problem. Treat each account as a node, and connect two accounts when they share an email. Merging is exactly taking connected components, and a union-find over account indices handles the transitive closure automatically. The name is just a label on each component - by the problem's guarantee, every account of one person carries the same name, so any member's name works.

## Approach

1. Initialize a union-find over the `n` accounts with path compression and union by size.
2. Walk the accounts with a map from email to the first account index that owned it. When an email is seen again in account `i`, union `i` with its previous owner; otherwise record `i` as the owner. This links every pair of accounts sharing an email.
3. Group emails by component root: for each account `i`, add all its emails to a set keyed by `find(i)`. The set removes duplicates.
4. Emit `[accounts[root][0]] + sorted(emails)` for each root.

```text
parent = [0..n-1], size = [1]*n
owner = {}
for i in 0..n-1:
    for email in accounts[i][1:]:
        if email in owner:
            union(i, owner[email])
        else:
            owner[email] = i

groups = {}
for i in 0..n-1:
    groups[find(i)] |= set(accounts[i][1:])

return [ [accounts[root][0]] + sorted(emails)
         for root, emails in groups ]
```

Union-find maintains the invariant that two accounts are in the same set exactly when a chain of shared emails connects them. Each shared email triggers a union, and unions are transitive and symmetric, so the final sets are the connected components. Every email is placed in the group of its account's root, so no email is lost and none is duplicated thanks to the set. Same-name accounts without a shared email land in different components and stay separate, while a chain of overlaps collapses to one entry. Sorting inside each group matches the required format, and the outer order is unconstrained.

## Complexity

- **Time:** `O(E * alpha(A) + E log E)` where `E` is the total number of emails and `A` the number of accounts - near-constant amortized union-find operations plus sorting the emails within groups.
- **Space:** `O(E + A)` for the owner map, the union-find arrays, the grouped sets and the output.

## Edge cases

- No shared emails: every account is its own group, even if names repeat.
- A chain A-B-C: all three merge into one person.
- The same email repeated inside one account: the set keeps it once.
- Same name, disjoint emails: separate output entries with the same name.
- A single account: returned with its emails sorted.
- All accounts linked: one merged entry.
- Emails are exact strings, so they are compared case-sensitively; no normalization is performed.
