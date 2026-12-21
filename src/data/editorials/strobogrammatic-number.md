A strobogrammatic number reads the same after a 180-degree rotation. The string represents an integer and can be up to 50 digits long. The naive trap is to check only that every digit belongs to the rotatable set `{0, 1, 6, 8, 9}`: position matters, because `6` must face a `9` and vice versa. Equally error-prone is literally rotating the string and forgetting to reverse it.

## Approach

Rotation reverses the string and maps each digit:

- `0 -> 0`
- `1 -> 1`
- `6 -> 9`
- `8 -> 8`
- `9 -> 6`
- `2, 3, 4, 5, 7` have no valid rotation.

Encode the map as an array indexed by digit, with `-1` for digits that do not rotate. Then walk two pointers from the ends toward the middle: the left digit's rotation must equal the right digit, and the right digit's rotation must equal the left digit - one direction suffices because the map is symmetric (it is an involution).

```text
d = [0, 1, -1, -1, -1, -1, 9, -1, 8, 6]
i = 0
j = length(num) - 1
while i <= j:
    a = int(num[i])
    b = int(num[j])
    if d[a] != b:
        return false
    i += 1
    j -= 1
return true
```

After rotation, position `i` becomes position `n-1-i`, and digit `x` becomes `d[x]`. The string is invariant exactly when `d[num[i]] == num[n-1-i]` for every mirrored pair. The loop checks each pair once; `i == j` covers the middle character, where the condition becomes `d[x] == x`, admitting only `0`, `1` and `8`. Invalid digits map to `-1`, which never equals a digit `0..9`, so they are rejected wherever they occur. Since every pair satisfies the rotation condition, applying the rotation to the whole string reproduces it.

## Complexity

- **Time:** `O(n)` - one comparison per mirrored pair, `n <= 50`.
- **Space:** `O(1)` - the fixed ten-entry map and two indices.

## Edge cases

- A single `0`, `1` or `8`: valid.
- A single `6` or `9`: invalid - each rotates to the other, not itself.
- A single `2`, `3`, `4`, `5` or `7`: invalid.
- Even length: every digit is paired; no middle check.
- `69` and `96`: valid, while `66` and `99`: invalid.
- Leading-zero input is excluded by the constraints, but the check itself would accept `0`-only strings such as `00`.
