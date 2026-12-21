An array is beautiful when its length is even and `nums[i] != nums[i+1]` for every even `i`. Deleting elements (with the rest shifting left) is allowed, and we want the minimum number of deletions. With $n \le 10^5$, a longest-beautiful-subsequence DP is the naive trap: it is more machinery than needed, and the parity condition couples the whole length rather than just local pairs. Deleting both members of an equal pair is another overreaction - one deletion is always enough to break it.

## Approach

Greedy left to right over the position `i` that would be next in the final array (always an even slot):

- If `nums[i] == nums[i+1]`, at least one of the two must go. Delete the first (`ans += 1`) and advance `i` by one, so the second becomes the new even-slot candidate.
- Otherwise keep both and advance `i` by two.

When fewer than two elements remain, fix the parity: the kept length is `n - ans`, so if it is odd, delete one more.

```text
i = 0; ans = 0
while i < n - 1:
    if nums[i] == nums[i+1]:
        ans += 1
        i += 1
    else:
        i += 2
ans += (n - ans) % 2
return ans
```

Invariant: before each comparison the kept prefix `nums[0..i-1]` minus deletions is beautiful and has even length `i - ans`, so `nums[i]` would land on an even result position. When the pair at `i` is equal, every beautiful result must drop at least one of them, since they cannot both sit at even/odd slots together; dropping the first is safe because the survivor is compared with exactly the same suffix as if the second had been dropped. When they differ, keeping both cannot violate any constraint - the pair sits at even/odd - so deleting would be unnecessary. Thus every deletion is forced by the same argument that shows the greedy count is a lower bound, and the final parity adjustment is forced by the even-length requirement, so the total is minimal.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the loop is skipped and parity deletes the element, giving 1 (the empty array is beautiful).
- Already beautiful: 0.
- All equal with even `n`: a run of length `r` costs `r - 1` deletions, then parity may delete the last survivor - for four equal values the whole array is deleted.
- A long run of equal values: each survivor is compared again with the next element.
- Two equal elements only: both are deleted.
- Odd `n` with distinct values: exactly one deletion for parity.
