Find the value that appears more than half the time in an array of up to 50,000 integers; the problem guarantees it exists. Sorting gets there in `O(n log n)` and a hash map in `O(n)` space, but the intended answer is Boyer-Moore voting: one pass, constant space. The trap is treating the surviving candidate as a guess that always needs a verification pass - with the existence guarantee it does not, though without the guarantee it would.

## Approach

Track a candidate `m` and a counter `cnt`.

- If `cnt` is 0, adopt the current value as the candidate and set the counter to 1.
- Otherwise increment when the value equals `m` and decrement when it differs.
- Return `m` after the scan.

```text
cnt = 0
m = 0
for v in nums:
    if cnt == 0:
        m, cnt = v, 1
    else if v == m:
        cnt += 1
    else:
        cnt -= 1
return m
```

Read the counter as the surplus of the candidate over everything else seen so far: each differing value cancels one copy of the candidate, and each matching value adds one. Every non-majority value together number fewer than half the array, so they cannot cancel all copies of the majority - after any full cancellation the majority still has more remaining copies than any other value, and it eventually becomes the candidate again. At the end, `m` is the majority: its surplus is positive because its count exceeds the total of all other values, while any other value's surplus is at most zero. The array is never empty, so `m` is always assigned.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` - two integers.

## Edge cases

- Single element: returned immediately.
- All values equal: the counter grows to n.
- Majority at the very end: earlier candidates are cancelled and the last block takes over.
- Alternating values before a long majority block: the counter may hit 0 many times; correctness does not depend on the candidate staying stable.
- Without the guarantee, a second pass counting `m` would be required; here it is provably unnecessary.
