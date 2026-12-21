Starting from `original`, repeatedly double it while the result is present in `nums`, and return the first value that is not. With up to `1000` elements, the naive trap is rescanning the array for every step of the chain - the array's order is irrelevant, and membership is the only question ever asked. A hash set answers it in constant time.

## Approach

Put every element of `nums` into a set. Then loop: while the current value is in the set, shift it left by one bit (equivalently, double it). Return the value that finally falls outside the set.

```text
s = set(nums)
while original in s:
    original <<= 1
return original
```

The invariant is that at the start of each iteration `original` is the current chain value, and every earlier value in the chain was found in `nums` and doubled as the rules require. If the current value is present, the process says to multiply by two, which the shift does exactly. If it is absent, the process stops and the current value is final. By induction the loop returns precisely what the step-by-step process would compute. Duplicates in `nums` change nothing, since the set records presence only, and the bound `nums[i] <= 1000` means the loop must stop once the value exceeds `1000` - at most about ten successful doublings from any starting point.

## Complexity

- **Time:** `O(n)` expected - building the set is one pass, and the chain has at most `O(log max)` successful lookups, each `O(1)` expected.
- **Space:** `O(n)` for the set.

## Edge cases

- `original` not in `nums`: the loop body never runs and the input value is returned unchanged.
- Duplicates of a chain value: the set holds it once, which is all that matters.
- A chain such as `3 -> 6 -> 12 -> 24`: each present value is consumed in turn.
- Values beyond `1000`: once the doubled value exceeds the largest input it cannot be present, so the loop terminates.
- A single-element array: either one doubling happens or none.
