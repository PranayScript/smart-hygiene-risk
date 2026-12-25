"""Eighteen small exercises. Run this file to check the examples."""

from collections import Counter, deque


def reverse(s):
    return s[::-1]


def palindrome(s):
    letters = "".join(c for c in s.casefold() if c.isalnum())
    return letters == reverse(letters)


def largest(xs):
    if not xs:
        raise ValueError("Empty list")
    best = xs[0]
    for n in xs[1:]:
        if n > best:
            best = n
    return best


def second_largest(xs):
    high = largest(xs)
    return largest([n for n in xs if n < high])


def unique(xs):
    return list(dict.fromkeys(xs))


def missing(xs):
    """Find the one missing member of 1..len(xs)+1."""
    n = len(xs) + 1
    if len(set(xs)) != len(xs) or any(x < 1 or x > n for x in xs):
        raise ValueError("Expected distinct integers from 1 to n")
    return n * (n + 1) // 2 - sum(xs)


def duplicates(xs):
    return [n for n, count in Counter(xs).items() if count > 1]


def frequencies(s):
    return dict(Counter(s))


def first_single(s):
    counts = Counter(s)
    return next((c for c in s if counts[c] == 1), None)


def merge(a, b):
    result = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    return result + a[i:] + b[j:]


def common(a, b):
    pool = set(b)
    return unique(x for x in a if x in pool)


class Stack:
    def __init__(self):
        self.values = []

    def push(self, x):
        self.values.append(x)

    def pop(self):
        return self.values.pop()


class Queue:
    def __init__(self):
        self.values = deque()

    def enqueue(self, x):
        self.values.append(x)

    def dequeue(self):
        return self.values.popleft()


def maximum_subarray(xs):
    if not xs:
        raise ValueError("Empty list")
    total = best = xs[0]
    for x in xs[1:]:
        total = max(x, total + x)
        best = max(best, total)
    return best


def insertion_sort(xs):
    result = list(xs)
    for i in range(1, len(result)):
        while i and result[i] < result[i - 1]:
            result[i], result[i - 1] = result[i - 1], result[i]
            i -= 1
    return result


def binary_search(xs, target):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        if xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


def factorial(n):
    if n < 0:
        raise ValueError("Negative input")
    return 1 if n == 0 else n * factorial(n - 1)


def balanced(text):
    depth = 0
    for c in text:
        depth += (c == "(") - (c == ")")
        if depth < 0:
            return False
    return depth == 0


if __name__ == "__main__":
    assert reverse("Akola") == "alokA"
    assert palindrome("Never odd or even")
    assert largest([-8, -6]) == -6
    assert second_largest([4, 4, 2]) == 2
    assert unique([3, 1, 1]) == [3, 1]
    assert missing([1, 3]) == 2
    assert duplicates([1, 1, 3]) == [1]
    assert frequencies("aba") == {"a": 2, "b": 1}
    assert first_single("aabca") == "b"
    assert merge([1, 4], [1, 3]) == [1, 1, 3, 4]
    assert common([3, 2, 2], [2]) == [2]
    stack = Stack()
    stack.push(2)
    stack.push(4)
    assert stack.pop() == 4
    queue = Queue()
    queue.enqueue(2)
    queue.enqueue(4)
    assert queue.dequeue() == 2
    assert maximum_subarray([-5, -2, -3]) == -2
    assert insertion_sort([3, 2, 1]) == [1, 2, 3]
    assert binary_search([1, 5, 9], 9) == 2
    assert factorial(5) == 120
    assert balanced("(x(y))") and not balanced(")(")
    print("18 exercises passed")
