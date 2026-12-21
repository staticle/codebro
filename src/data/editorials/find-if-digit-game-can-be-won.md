`nums` contains positive integers at most 99, so every number is either single-digit or double-digit. Alice takes one of those two groups entirely and Bob gets the rest, and Alice wins only if her sum is strictly larger. With at most 100 numbers, a naive solution might enumerate subsets or simulate turns, but Alice has exactly two legal moves.

## The key observation

Let $a$ be the sum of the single-digit numbers and $b$ the sum of the double-digit ones. If Alice takes the singles she wins iff $a > b$; if she takes the doubles she wins iff $b > a$. So she can win iff $a \ne b$ - a tie loses either way.

## Approach

Compute both group sums in one pass and compare them.

```text
a = 0
b = 0
for x in nums:
    if x < 10:
        a += x
    else:
        b += x
return a != b
```

Checking both moves exhausts Alice's options: when $a > b$ she takes the singles, when $b > a$ she takes the doubles, and when $a = b$ no choice gives a strictly greater sum. The test `x < 10` matches the constraint $1 \le nums[i] \le 99$, so no number is misclassified, and the group sums are exactly what each player would receive.

## Complexity

- **Time:** $O(n)$ - one pass over `nums`.
- **Space:** $O(1)$ - two sums.

## Edge cases

- Equal sums, e.g. `[1,2,3,4,10]` with 10 against 10 - answer `false`.
- All numbers single-digit - $b = 0 < a$, answer `true`.
- All numbers double-digit - $a = 0 < b$, answer `true`.
- A single number - whichever group it belongs to is non-empty and the other is zero, so answer `true`.
- Numbers are positive, so a non-empty group always has a positive sum; only a true tie can make Alice lose.
