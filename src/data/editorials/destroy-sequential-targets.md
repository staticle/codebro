Seeding the machine with `nums[i]` destroys every target of the form `nums[i] + c * space` for $c \ge 0$. Among all seeds that destroy the maximum number of targets, return the smallest seed value. A tempting simulation - try each seed and walk forward through the number line - is $O(n^2)$ in the worst case. The reference instead notices that a seed only ever reaches targets with the same remainder modulo `space`.

## The key observation

Write each target as $r + q \cdot \text{space}$ with $r = v \bmod \text{space}$. A seed $v$ destroys exactly the targets in its residue class $r$ that are at least $v$. Because $c$ cannot be negative, the best seed for a class is its minimum element: it reaches the whole class, while any larger seed misses the smaller members. So the problem becomes: pick the residue class with the most targets, and in case of ties the one whose minimum is smallest.

## Approach

Count the targets per residue. Then walk the array once, keeping the best count seen so far and the smallest seed that achieves it.

```text
cnt = Counter(v mod space for v in nums)
ans = 0
best = 0
for v in nums:
    t = cnt[v mod space]
    if t > best or (t == best and v < ans):
        ans = v
        best = t
return ans
```

Every seed in a class destroys the same number of targets, namely the class size, so comparing class sizes is exactly comparing destroyed counts. The update rule keeps the maximum count and, among equal counts, the minimum value - the second example shows why the tie-break matters: residues of `[1,3,5]` and `[2,4,6]` both have size $3$, and the answer is $1$, not $2$. The scan visits every element, so the minimum of every class is considered, and `ans` ends as the smallest seed among the largest classes.

## Complexity

- **Time:** $O(n)$ expected - one counting pass and one scan with hash lookups.
- **Space:** $O(n)$ for the residue counts.

## Edge cases

- `space` larger than every target: all residues are distinct, so every class has size $1$ and the answer is the minimum element.
- Duplicate targets: they count separately in the class size, which is correct - each is a target.
- Single element: return it.
- Two classes tied at the maximum: the smaller minimum wins.
