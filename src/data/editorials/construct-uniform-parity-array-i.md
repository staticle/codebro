You must turn every element of `nums1` into a number of one uniform parity, where each element may either stay as it is or become `nums1[i] - nums1[j]` for any other index $j$. Part I places no lower bound on that difference, so negatives are fair game. The temptation is to case-split on parity patterns and simulate candidate constructions; with $n \le 100$ that would even pass, but the reference solution reveals the truth: the answer is always `true`, and the whole editorial is a two-case existence proof.

## The key observation

Subtraction flips parity exactly when you subtract an odd number: even minus odd is odd, odd minus even is odd, and odd minus odd is even. So if the array contains at least one odd element, every even element can be made odd by subtracting that odd, while every odd element simply keeps its value. If the array contains no odd element, all elements are already even and nothing needs to be done. There is no third case, and Part I never requires results to be positive, so no construction can fail.

## Approach

- Check nothing. Return `true` unconditionally.
- The proof behind the return: either an odd exists - keep all odds and subtract one fixed odd from every even - or no odd exists and the all-even target is already satisfied by keeping every value.

```text
return true
```

For the case with an odd $o$: each even $e$ takes $e - o$, which is odd; each odd keeps itself. Every index uses a legal choice - the subtracting index differs from the target index because parities differ - and the resulting array is all odd. In the odd-free case the array is all even by assumption. Both targets ("all odd" or "all even") are therefore always reachable, which is exactly what the function must decide.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- A single element: it keeps its own value and is trivially uniform, so `true` either way.
- An all-even array such as `[4,6]`: keep everything, answer `true`.
- A mixed array such as `[2,3]`: subtract to make all odd, answer `true`.
- An all-odd array: keep everything, answer `true`.
- Negative intermediate values are allowed here; that freedom is precisely why Part I is unconditional, and Part II - which demands `nums1[i] - nums1[j] >= 1` - is where the problem gets interesting.
