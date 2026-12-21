A truck gets 10 km per liter, and every time 5 liters have been burned from the main tank, one liter is moved over from the additional tank if any is left. Return the maximum distance. Both tanks hold at most 100 liters, so the state space is tiny and an exact simulation is both simplest and safest. The naive traps are adding both tanks and multiplying by 10, which ignores that transfers are one liter per 5 burned, and forgetting that a transferred liter can itself help reach the next multiple of five.

## Approach

Burn fuel one liter at a time. Keep `used`, the number of liters burned so far, and add 10 km for every liter. After burning a liter, if `used` is a multiple of 5 and the additional tank is not empty, move one liter into the main tank. Continue while the main tank has fuel.

```text
distanceTraveled(mainTank, additionalTank):
    ans = 0
    used = 0
    while mainTank > 0:
        used += 1
        ans += 10
        mainTank -= 1
        if used % 5 == 0 and additionalTank > 0:
            additionalTank -= 1
            mainTank += 1
    return ans
```

The loop invariant is that `mainTank` is the fuel actually available, `used` is the total burned and `ans = 10 * used`. Burning one liter covers exactly 10 km. The transfer condition fires exactly on every fifth burned liter while the additional tank has fuel, and adding the liter to `mainTank` models the immediate injection, so injected fuel is burned - and counted toward later multiples of five - exactly as the rules describe. Each iteration consumes one liter, and transfers are bounded by the additional tank, so the loop terminates with `ans` equal to the maximum distance.

## Complexity

- **Time:** $O(mainTank + additionalTank)$ iterations, at most a few hundred under the constraints.
- **Space:** $O(1)$ - only counters.

## Edge cases

- `mainTank < 5`: no transfer ever happens, answer `10 * mainTank`.
- `additionalTank = 0`: same behavior.
- `mainTank = 5` with fuel available: 5 liters plus 1 transferred liter, 60 km.
- The fifth liter is the last one: the transfer happens but its liter is then burned in the next iteration.
- A very large additional tank: transfers are still capped at one per 5 liters burned.
