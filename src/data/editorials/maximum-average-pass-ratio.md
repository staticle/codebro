Assign `extraStudents` guaranteed-pass students to classes so that the average pass ratio is maximized. The naive traps are intuitive and wrong: sending every student to the class with the lowest current ratio, or to the highest one, does not maximize the average. What matters is the marginal improvement a student brings, which shrinks as a class grows. And with both `classes.length` and `extraStudents` up to `10^5`, rescanning all classes for the best one after each assignment is `O(extra * m)` - too slow - so the states belong in a heap.

## The key observation

Adding one student to a class `(p, t)` changes its ratio by

$$\frac{p+1}{t+1} - \frac{p}{t} = \frac{t-p}{t(t+1)}.$$

This gain is positive while `p < t` and decreases as `p` and `t` grow, so each class is a sequence of non-increasing marginal gains. The total ratio is the sum of the per-class ratios, so the problem is to pick `extra` increments from these sequences, each sequence taken as a prefix - and greedily taking the largest available gain at every step is exactly picking the globally largest `extra` gains, which is optimal.

## Approach

- Build a max-heap of `(-gain, p, t)` for every class, where `gain = (p+1)/(t+1) - p/t`.
- Repeat `extraStudents` times: pop the class with the largest gain, increment both `p` and `t`, recompute its gain and push it back.
- After all students are placed, sum `p / t` over the final classes and divide by the number of classes.

```text
heap = [(-gain(p, t), p, t) for (p, t) in classes]
heapify(heap)
repeat extraStudents times:
    _, p, t = pop(heap)
    p, t = p + 1, t + 1
    push(heap, (-gain(p, t), p, t))
return (sum(p / t for (_, p, t) in heap)) / len(classes)
```

Model each class as its sequence of marginal gains `g1 >= g2 >= ...`. Any assignment of `k` students to a class takes the first `k` gains of its sequence, so the choice is exactly a set of `extra` gains that is prefix-closed within each sequence. Because each sequence is non-increasing, the globally largest `extra` gains automatically form a prefix-closed set: if `g_{c,i}` is selected, every earlier gain `g_{c,j} >= g_{c,i}` for `j < i` is at least as large and therefore selected too. Greedy, which takes the current maximum and recomputes, produces precisely that set. Hence its total gain - and thus the final average - is maximal. The Java comparator orders by gain descending using `Double.compare(y, x)`, and the Python heap negates the gain to turn a min-heap into a max-heap; both implement the same rule.

## Complexity

- **Time:** `O((m + extra) log m)` - heap construction, then one pop/push pair per student.
- **Space:** `O(m)` for the heap.

## Edge cases

- A single class: every student must go there, and the heap still works.
- A class already at ratio `1` (`p == t`): its gain is `0`, so it is only chosen when nothing better exists, and it stays at `1`.
- Ties between classes: either choice is optimal.
- Floating-point gains: doubles are within the `10^-5` acceptance tolerance; exact comparison would cross-multiply.
- `extraStudents` is at least `1` by the constraints, but the loop also handles `0` naturally.
- Initial ratios are in `(0, 1]`, and the final average never decreases.
