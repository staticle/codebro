A knight stands on a phone keypad and dials a number by jumping between numeric cells with legal knight moves. Count how many distinct length-`n` numbers can be dialed, starting anywhere, modulo $10^9 + 7$, with $n \le 5000$. The naive approach - enumerate every jump sequence - branches up to three ways per step, roughly $10 \cdot 3^{n-1}$ paths, and collapses immediately.

## Approach

Dynamic programming over the ten digits. Let `f[d]` be the number of valid sequences of the current length that end on digit `d`. For length 1, every digit is a valid one-digit number, so `f = [1] * 10`. Extending to the next length, a sequence ending at `d` can only come from a digit a knight can jump from into `d`:

```text
f = [1] * 10
repeat n - 1 times:
    g = [0] * 10
    g[0] = f[4] + f[6]
    g[1] = f[6] + f[8]
    g[2] = f[7] + f[9]
    g[3] = f[4] + f[8]
    g[4] = f[0] + f[3] + f[9]
    g[6] = f[0] + f[1] + f[7]
    g[7] = f[2] + f[6]
    g[8] = f[1] + f[3]
    g[9] = f[2] + f[4]
    f = g
return sum(f) mod (10^9 + 7)
```

Digit `5` has no knight moves at all, so `g[5]` stays `0` - it contributes only as a length-1 number. The C++ reference reduces each entry modulo $10^9+7$ while filling `g`; the Python reference keeps exact big integers and takes the modulus once at the end, which yields the same result.

## Correctness

Invariant: after processing length $L$, `f[d]` equals the number of distinct length-$L$ numbers ending at digit `d`. For $L = 1$ this is trivially one per digit. A length-$(L+1)$ number ending at `d` is uniquely its length-$L$ prefix plus the final digit `d`, and that prefix must end at a knight-neighbor of `d`; conversely every such prefix extends to a valid number. Summing `f` over the predecessors therefore counts each number exactly once, since numbers are distinguished by the whole digit sequence and classified by their last digit. Summing `f` over all digits gives the total.

## Complexity

- **Time:** `O(n)` - `n-1` rounds, each doing a constant amount of work across ten digits.
- **Space:** `O(1)` - two arrays of size ten.

## Edge cases

- `n = 1`: no rounds run, answer `10`.
- `n = 2`: answer `20`, the total number of knight edges on the keypad.
- Digit `5`: isolated; it is counted for `n = 1` and never afterwards.
- Large `n`: the counts grow exponentially, so the modulus is mandatory; reducing at each step keeps C++ values in range.
- `n = 5000`: only 5000 rounds, easily within limits.
- A digit with no incoming moves at some length simply receives zero.
