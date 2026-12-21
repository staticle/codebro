Return every element that appears more than $\lfloor n/3 \rfloor$ times. At most two values can clear that bar, since three values each exceeding a third would sum past $n$. A hash map solves it in $O(n)$ space; the follow-up asks for $O(1)$ space, which is the real constraint. The naive trap is assuming the single-candidate Boyer-Moore algorithm extends by simply tracking two counters - the candidates it leaves behind still need to be verified against the array, and the two candidate slots must stay distinct.

## Approach

The reference solution generalizes Boyer-Moore cancellation to two candidates. Keep `m1, m2` and counters `n1, n2`, starting with `m1 = 0, m2 = 1` and both counters zero (distinct sentinels). For each value `x`:

- if `x == m1`, increment `n1`;
- else if `x == m2`, increment `n2`;
- else if `n1 == 0`, adopt `m1 = x, n1 = 1`;
- else if `n2 == 0`, adopt `m2 = x, n2 = 1`;
- otherwise decrement both counters.

After the pass, count the actual occurrences of `m1` and `m2` and keep those exceeding `n / 3`.

```text
n1 = n2 = 0
m1, m2 = 0, 1
for x in nums:
    if x == m1: n1 += 1
    elif x == m2: n2 += 1
    elif n1 == 0: m1, n1 = x, 1
    elif n2 == 0: m2, n2 = x, 1
    else: n1 -= 1; n2 -= 1
ans = []
for m in [m1, m2]:
    if nums.count(m) > len(nums) // 3:
        ans.append(m)
return ans
```

Why is it correct? Each final `else` cancels a triple of three distinct values - one `m1`, one `m2` and `x` - and cancelled elements are never reused. If a value occurring more than $n/3$ times were fully cancelled, its occurrences would form more than $n/3$ triples, each needing two additional distinct elements, for more than $n$ elements in total - impossible. So every true majority survives as one of the two candidates; the final count pass discards candidates that do not actually reach the threshold.

## Complexity

- **Time:** $O(n)$ - one cancellation pass plus two counting passes.
- **Space:** $O(1)$ - four variables regardless of input size.

## Edge cases

- Single element: `[1]` - the sentinel `m2 = 1` gets counted and verified.
- Two distinct elements: both exceed `n // 3 = 0`.
- All equal: one candidate absorbs everything, the other is filtered out.
- Exactly `n/3` occurrences: strictly greater is required, so it is excluded.
- Negative values: comparison only, no arithmetic on values.
- The answer order is unspecified; the reference emits `m1` before `m2`.
