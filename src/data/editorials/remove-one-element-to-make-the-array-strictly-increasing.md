Given an array of up to 1000 elements, decide whether deleting exactly one element - or none, when the array is already strictly increasing - leaves a strictly increasing array. Brute force checks every deletion in $O(n^2)$, which fits the constraints, but the intended insight is $O(n)$: only the first descent can matter. The traps are forgetting to validate the rest of the array after the repair, and the boundary comparison `nums[i-1] < nums[i+1]` that a local swap can still violate.

## The key observation

Scan while `nums[i] < nums[i+1]` and let $i$ be the first index where the comparison fails. Any valid solution must remove either $i$ or $i+1$: if it removes anything else, both elements survive with nothing between them, so the violation remains. Everything before $i$ is already increasing, so it is enough to fully re-check the two candidates.

## Approach

`check(k)` walks the array skipping index $k$ and verifies strict increase against the previous kept value. Then return `check(i) || check(i+1)`. If the array was already increasing, $i$ ends at the last index and `check(i)` removes only the final element, which is still increasing - true, as required.

```text
check(k):
    prev = -infinity
    for i in 0..n-1:
        if i == k: continue
        if prev >= nums[i]: return false
        prev = nums[i]
    return true

i = 0
while i + 1 < n and nums[i] < nums[i+1]:
    i += 1
return check(i) or check(i+1)
```

The candidate set is complete by the observation: every valid deletion removes $i$ or $i+1$. `check` decides each candidate exactly, so the disjunction is true iff some single deletion makes the array strictly increasing. The already-increasing case is covered because removing the last element of an increasing array keeps it increasing.

## Complexity

- **Time:** $O(n)$ - the scan is linear and each of the two checks is linear.
- **Space:** $O(1)$.

## Edge cases

- Already strictly increasing: true.
- `[1,1,1]`: both candidates leave `[1,1]`, so false.
- A descent at the very first pair: candidates are index 0 and 1.
- A descent at the last pair.
- `n == 2`: removing either element leaves a one-element array, which is increasing - true.
- Multiple descents (`[1,2,1,0]`): neither candidate fixes the other descent, so false.
- Duplicates around the removed index: `check` compares kept neighbours directly, catching `nums[i-1] >= nums[i+1]`.
