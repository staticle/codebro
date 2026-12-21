Each log entry is a user ID and a minute, and a user's active minutes (UAM) is the number of distinct minutes in which they acted - repeated actions in the same minute count once. Return a 1-indexed array of length `k` where position `j` counts users with UAM `j`. The trap is counting log rows per user, which overcounts duplicates, or sorting all logs when only distinctness is needed.

## Approach

- Map each user ID to a set of minutes, adding every log entry.
- Allocate an answer array of `k` zeros.
- For each user's set, increment the bucket at `size - 1`.

```text
users = {}
for (id, minute) in logs:
    users[id].add(minute)

ans = [0] * k
for minutes in users.values():
    ans[len(minutes) - 1] += 1
return ans
```

The set for a user contains exactly the distinct minutes they acted, so its size is their UAM. Each user contributes one to the bucket indexed by that size, so the buckets partition all users and `ans[j-1]` is precisely the number with UAM `j`. The constraint that `k` is at least the maximum UAM keeps every index in range; larger `k` simply leaves trailing zeros.

## Complexity

- **Time:** `O(N)` expected, where `N` is the number of log entries - one hash insertion per entry and one pass over the users.
- **Space:** `O(N)` - the sets together hold at most `N` distinct `(user, minute)` entries.

## Edge cases

- Duplicate `(id, minute)` rows: the set stores the minute once.
- Several users acting in the same minute: separate sets, so all are counted.
- A user with a single action: UAM 1, bucket `ans[0]`.
- `k` larger than any UAM: the extra positions stay zero.
- `k` equal to the maximum UAM: the last bucket may be non-zero.
- User IDs up to `10^9` are only used as hash keys.
