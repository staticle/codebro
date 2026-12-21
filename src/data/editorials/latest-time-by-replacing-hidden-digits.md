`time` is a five-character string `hh:mm` where each `?` is a wildcard, and we must return the latest valid time between `00:00` and `23:59`. The guarantee that at least one valid completion exists means no backtracking is needed. The naive trap is enumerating all 1440 times, or trying digits 9 down to 0 at every wildcard with a validity check; both work, but the fields are almost independent - the only interaction is between the two hour digits - so four greedy decisions suffice.

## Approach

Fill the digits from most significant to least, because a later digit can never compensate for a smaller earlier one:

- Hour tens: if `?`, use `2` unless the hour units digit is already `4`-`9`, in which case `2` would exceed 23 and `1` is the best choice.
- Hour units: if `?`, use `3` when the tens digit is `2`, otherwise `9`.
- Minute tens: if `?`, use `5`.
- Minute units: if `?`, use `9`.

The order matters: hour tens is decided first, but it consults the current units character, and hour units is filled afterwards using the final tens digit.

```text
t = characters of time
if t[0] == '?':
    t[0] = '1' if '4' <= t[1] <= '9' else '2'
if t[1] == '?':
    t[1] = '3' if t[0] == '2' else '9'
if t[3] == '?': t[3] = '5'
if t[4] == '?': t[4] = '9'
return t joined
```

Every valid time has hour at most 23, so the tens digit is at most 2, and if it is 2 the units digit is at most 3. When the tens digit is unknown, `2` is feasible exactly when the known units digit is at most 3, and otherwise `1` is the largest feasible choice. Once the tens digit is fixed, the largest feasible units digit is `3` for `2?` and `9` otherwise. Minutes have no coupling at all because every value `00`-`59` is valid. Fixed-width `hh:mm` strings compare lexicographically in the same order as chronologically, so choosing greedily from the most significant position yields the maximum, and the guarantee ensures each greedy choice leaves at least one valid completion.

## Complexity

- **Time:** `O(1)` - at most four decisions.
- **Space:** `O(1)` extra (the reference modifies a copy of the five-character string).

## Edge cases

- `??:??` becomes `23:59`.
- `2?:?0` becomes `23:50`.
- `?9:??` becomes `19:59`, since hour tens cannot be 2 with units 9.
- `0?:3?` becomes `09:39`.
- `1?:22` becomes `19:22`.
- Minute tens is always capped at 5 and units at 9, so no validity check is ever needed there.
