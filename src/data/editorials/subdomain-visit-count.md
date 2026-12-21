Each entry of `cpdomains` is a count-paired domain: a visit count, a space, and a domain such as `discuss.leetcode.com`. Visiting a domain also visits every parent domain, so the count must be credited to the full domain and to each suffix beginning after a dot. With at most 100 entries of at most 100 characters and counts up to 10^4, totals are small and fit easily in 32 bits. The naive trap is splitting each domain on dots, rebuilding every parent by joining, and then mishandling one of them - or counting only the domain as written and forgetting that `com` and `leetcode.com` are visited too. Extra splits and joins also make it easy to credit the same suffix twice.

## Approach

The reference solution never splits: it treats the space and every dot as boundaries and takes the substring after each boundary.

1. Parse the visit count as the integer before the first space.
2. Walk the entry from that space to the end. Whenever the current character is `' '` or `'.'`, the text after it is a suffix: the space yields the full domain, each dot yields one parent domain.
3. Add the count to a hash map keyed by that suffix.
4. Turn each map entry into `"count domain"` and return them in any order.

```text
counts = empty map
for entry in cpdomains:
    space = index of first ' ' in entry
    v = integer(entry[0 .. space))
    for i from space to length(entry) - 1:
        if entry[i] is ' ' or '.':
            counts[entry[i + 1 ..]] += v
return [str(v) + " " + domain for domain, v in counts]
```

## Correctness

After each entry is processed, `counts[d]` equals the total visits to `d` over all entries seen so far, for `d` and every ancestor of `d`. The reason is that a domain appears in an entry exactly once as the suffix following its own boundary character - the space for the full domain, the dot that precedes each parent - so every suffix receives the entry's count exactly once. Since a visit to a domain implies a visit to all of its ancestors, accumulating these suffixes is precisely the required total, with no double counting. The map merges contributions across entries, so the final counts are correct for every subdomain that ever appears.

## Complexity

- **Time:** `O(L)`, where `L` is the total number of characters across all entries - each character is inspected once, and hash map operations are `O(1)` on average.
- **Space:** `O(L)` worst case for the map and the output, since there are at most `L` distinct suffixes.

## Edge cases

- Two-label domains such as `yahoo.com`: only one dot, so two suffixes are credited.
- The same subdomain appearing in several entries: counts accumulate in the map.
- Repetition inside one entry is impossible, but the map handles it anyway.
- A domain that is a suffix of another (`mail.com` inside `google.mail.com`) is merged correctly.
- Counts up to `100 * 10^4`: use an integer type that does not truncate.
- The output order is arbitrary; no sorting is required.
