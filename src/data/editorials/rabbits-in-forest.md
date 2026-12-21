We only see the answers of the rabbits that were asked. A rabbit answering `x` says that `x` other rabbits share its color, so its color group has exactly `x + 1` rabbits - but the group may also contain rabbits that never answered. The naive traps are to assume all rabbits that gave the same answer share one color (which undercounts when more than `x + 1` of them answered `x`) or to count only the rabbits in the array (which forgets the unasked members that each group must have).

## Approach

Count how many times each answer occurs. For a distinct answer `x` with `v` rabbits:

- Each color group compatible with `x` contains exactly `x + 1` rabbits, so the `v` answers need at least `ceil(v / (x + 1))` groups.
- That many groups suffice, because the remaining seats in each group can be filled by rabbits that were never asked.
- Every such group contributes its full size `x + 1` to the forest, so this answer contributes `ceil(v / (x + 1)) * (x + 1)` rabbits.

Sum this over all distinct answers.

```text
count = frequency of each value in answers
total = 0
for x, v in count:
    group = x + 1
    total += ceil(v / group) * group
return total
```

Groups belonging to different answers cannot be the same color: a rabbit answering `x` lives in a group of size `x + 1`, so two rabbits with different answers are never in the same group. Within one answer, at most `x + 1` rabbits fit per group, so `ceil(v / (x + 1))` groups is both necessary and achievable. The sum is therefore exactly the minimum possible number of rabbits.

## Complexity

- **Time:** $O(n)$ - one pass to count, then one step per distinct answer.
- **Space:** $O(n)$ - the frequency map holds at most `n` distinct answers.

## Edge cases

- `answers = [0]`: group size 1, the rabbit is alone, answer 1.
- Many `0` answers: each rabbit is its own group, so the count is the number of zeros.
- `v` a multiple of `x + 1`: no extra rabbits are added, the contribution is exactly `v`.
- `answers = [10, 10, 10]`: one group of 11 is needed, answer 11.
- Mixed answers never share groups, so each distinct answer is handled independently.
