Two operations are allowed: `"00" -> "10"` (which creates a one and removes a zero) and `"10" -> "01"` (which moves a zero left and a one right). The goal is the lexicographically largest reachable string. The naive trap is exploring the reachable set - it branches exponentially - or repeatedly applying whichever operation looks locally good. What matters is a pair of invariants: the second operation only rearranges, and the first can never eliminate the last zero.

## The key observation

Let `L` be the index of the leftmost zero and `c` the number of zeros. The quantity `L + c - 1` never increases:

- `"10" -> "01"` at `(j, j+1)`: the zero moves to `j`. Since position `j` held a one, `j != L`, and `j+1 >= L`, so `j > L`; both `L` and `c` are unchanged.
- `"00" -> "10"` at `(j, j+1)`: both are zeros, so `j >= L`. If `j == L`, the leftmost zero becomes `j+1` and `c` drops by one, so `L + c - 1` is unchanged. If `j > L`, `L` stays and `c` drops, so it decreases.

Initially the potential is `firstZero + zeros - 1`; a string ending with a single zero at `q` has potential `q`. So no reachable string can put its last remaining zero further right than that. The bound is attained: while two zeros remain, slide the second zero left with operation 2 until it touches the leftmost zero, then apply operation 1 - the leftmost zero advances by one and the count drops by one, preserving the potential. After `zeros - 1` rounds, one zero sits exactly at `firstZero + zeros - 1` and everything else is a one.

## Approach

1. Find the first zero. If there is none, the string is already all ones - return it unchanged.
2. Count the zeros after it.
3. Return ones, a single zero at index `firstZero + zerosAfter`, then ones.

```text
maximumBinaryString(binary):
    k = binary.indexOf('0')
    if k == -1:
        return binary
    k += count of '0' in binary[k+1:]
    return '1' * k + '0' + '1' * (binary.length - k - 1)
```

The Python reference computes exactly this; the Java version fills a char array with ones and writes a single zero at index `k`.

Among all reachable strings, compare the first zero: it is at most `L + c - 1` by the potential bound. The constructed string has ones before `firstZero + zeros - 1`, while any other reachable string has a zero no later than that index; if its first zero is earlier it loses immediately, and if it is at the same index, the constructed string has only ones afterwards, so it wins again. Hence it is the maximum.

## Complexity

- **Time:** `O(n)` - one scan for the first zero and one count.
- **Space:** `O(n)` for the returned string (the Java version modifies a copy of the input).

## Edge cases

- No zero: the string is unchanged.
- A single zero: it stays where it is, e.g. `"01"` remains `"01"`.
- All zeros `"000"`: the answer is `"110"`.
- `"000110"`: first zero at 0 with four zeros total, so the zero lands at index 3 - `"111011"`.
- Zeros only at the front versus interleaved: the formula depends only on the first zero and the total count.
