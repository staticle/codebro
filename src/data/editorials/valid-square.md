Given four integer points in arbitrary order, decide whether they are the vertices of a square: four equal positive sides and right angles. Because the order is arbitrary, checking `p1-p2`, `p2-p3`, ... as sides would be wrong. The naive trap is sorting the points and checking only that the four side lengths are equal - a rhombus satisfies that but is not a square.

## Approach

Work with squared distances, which stay exact integers and need no square roots. For a triple `(a, b, c)` compute `d1 = |ab|^2`, `d2 = |ac|^2`, `d3 = |bc|^2`. The triple forms a right isosceles triangle exactly when two distances are equal, positive, and their sum equals the third (Pythagoras): `d1 == d2 && d1 + d2 == d3 && d1 > 0`, or the same condition with any other pair as the equal legs.

The solution applies that test to all four triples:

`check(p1,p2,p3) && check(p1,p3,p4) && check(p1,p2,p4) && check(p2,p3,p4)`

```text
check(a, b, c):
    d1 = dist2(a, b)
    d2 = dist2(a, c)
    d3 = dist2(b, c)
    return (d1 == d2 and d1 + d2 == d3 and d1 > 0)
        or (d1 == d3 and d1 + d3 == d2 and d1 > 0)
        or (d2 == d3 and d2 + d3 == d1 and d2 > 0)

return check(p1, p2, p3) and check(p1, p2, p4)
   and check(p1, p3, p4) and check(p2, p3, p4)
```

The `d1 > 0` guard rejects coincident points: with a zero distance the equal-and-sum condition could otherwise hold degenerately.

Any three vertices of a square form a right isosceles triangle - the right angle sits at one corner, the equal legs are sides and the hypotenuse is a diagonal - so a real square passes all four checks. Conversely, if every triple is right isosceles, take any triple: it fixes a right angle at one point with two equal legs `s`, so the three points are three corners of a square. The fourth point must be equidistant from both ends of the hypotenuse at distance `s`; the only points with that property are the two possible remaining corners, and both choices complete a square. Hence all four triples passing means the points are exactly a square's vertices.

## Complexity

- **Time:** `O(1)` - four checks, each three distance computations.
- **Space:** `O(1)`.

## Edge cases

- Duplicate points: a zero distance fails the `d1 > 0` guard, so the answer is false.
- A non-square rhombus, e.g. `[0,0], [2,1], [4,0], [2,-1]`, fails the triple test.
- Negative coordinates are fine; squared distances are always non-negative.
- Coordinates up to `10^4` give squared distances up to `8 * 10^8`, which still fits a signed 32-bit integer, so the Java `int` arithmetic does not overflow.
- The input order of the four points is irrelevant because every triple is checked.
