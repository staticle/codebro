Both arrays have length $n$ and exactly $n/2$ elements must be removed from each, so at most $n$ elements survive overall. The goal is to maximize the number of distinct values among the survivors. The trap is ignoring the per-array quota: a value that appears only in `nums1` still consumes one of `nums1`'s $n/2$ surviving slots, and duplicates cannot be kept for free.

## Approach

Reduce each array to its set, $S_1$ and $S_2$, and classify values:

- $a = |S_1 \setminus S_2|$: values available only from `nums1`.
- $b = |S_2 \setminus S_1|$: values available only from `nums2`.
- $c = |S_1 \cap S_2|$: values available from both.

From `nums1` at most $n/2$ distinct values can survive, so its exclusive contribution is capped: $\min(a, n/2)$; similarly $\min(b, n/2)$ from `nums2`. Every shared value counts once but can be sourced from whichever array still has a free slot, so all $c$ of them are candidates. Finally the set cannot exceed $n$ elements, giving $\min(n,\ \min(a, n/2) + \min(b, n/2) + c)$.

```text
s1 = set(nums1); s2 = set(nums2)
n = len(nums1)
a = |s1 - s2|
b = |s2 - s1|
c = |s1 & s2|
return min(n, min(a, n//2) + min(b, n//2) + c)
```

For the upper bound: any surviving value is in $S_1 \cup S_2$; exclusive values of `nums1` are at most $a$ and also at most the $n/2$ survivors from `nums1`, and similarly on the other side; shared values number at most $c$; and no set of survivors exceeds $n$ elements. For attainability: keep $\min(a, n/2)$ exclusive values from each side, then fill remaining slots with shared values - they are available in both arrays, so they can be assigned to whichever side still has capacity, and the total capacity is exactly $n$, which is why the outer cap is tight. Hence the formula is both a bound and achievable.

## Complexity

- **Time:** $O(n)$ expected - building two hash sets and comparing them.
- **Space:** $O(n)$ for the sets.

## Edge cases

- $n = 2$: exactly one element survives from each array.
- Arrays identical, e.g. `[1,2]` and `[1,2]`: $a = b = 0$, $c = 2$, answer $\min(2, 2) = 2$ - different shared values can be kept from the two arrays.
- Identical arrays with a single repeated value: `[1,1]`, `[1,1]` gives $c = 1$, answer 1.
- Disjoint arrays: $a = b = n$, answer $\min(n, n/2 + n/2) = n$.
- One array entirely duplicated elsewhere: its exclusive count is 0, and shared values are sourced from the other side.
- Values up to $10^9$: hashing handles them without coordinate compression.
