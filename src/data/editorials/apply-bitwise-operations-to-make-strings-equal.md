Two binary strings `s` and `target` of equal length $n \ge 2$ are given. One operation picks two different indices $i, j$ and simultaneously replaces the pair $(s_i, s_j)$ with $(s_i \lor s_j,\ s_i \oplus s_j)$. The question is whether some sequence of operations turns `s` into `target`. With $n$ up to $10^5$ there are $2^n$ possible strings, so searching the state space or simulating operations is hopeless - the operation has to be characterized structurally instead.

## The key observation

Enumerate the four possible bit pairs: $(0,0) \to (0,0)$, $(0,1) \to (1,1)$, $(1,0) \to (1,1)$, $(1,1) \to (1,0)$. Two facts follow. First, a string of all zeros can never change - the operation on zeros produces zeros - and a string containing a 1 always keeps at least one 1. So "contains a 1" is invariant. Second, when a 1 exists, every position can be rewritten: to put a 1 at a zero position $j$, operate on $(1,0)$ at $(i,j)$; to clear an unwanted 1 at $j$, operate on $(1,1)$ at $(i,j)$ using another 1 at $i$. Each step keeps a 1 alive, so the process never gets stuck.

## Approach

Check whether each string contains at least one `1` and compare the two booleans - equal booleans means reachable, different means not.

```text
has_s = any character of s is '1'
has_t = any character of target is '1'
return has_s == has_t
```

The all-zero string is the only member of its class: no operation creates a 1 from zeros, and it is already equal to itself. For strings containing a 1, the rewriting argument transforms `s` into any target containing a 1 - fix positions one at a time, always using a surviving 1 as the partner - so that class is exactly "contains a 1". Comparing membership booleans therefore decides reachability exactly.

## Complexity

- **Time:** $O(n)$ - one scan per string (the `in` check short-circuits).
- **Space:** $O(1)$.

## Edge cases

- Both all zeros: `true`, the strings are already equal.
- `s` has a 1 but `target` does not: `false` - a 1 can be moved and duplicated but never eliminated entirely.
- `target` has a 1 but `s` does not: `false` - zeros cannot create a 1.
- `s == target`: `true` with zero operations.
- `n = 2`: the smallest legal input; two different indices always exist.
