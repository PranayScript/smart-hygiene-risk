"""Inheritance, encapsulation, list comprehensions and exception handling."""


class Applicant:
    def __init__(self, name, marks):
        if not 0 <= marks <= 100:
            raise ValueError("Marks must be between 0 and 100")
        self.name = name
        self.__marks = marks

    @property
    def marks(self):
        return self.__marks

    def eligible(self):
        return self.marks >= 75


class MeritApplicant(Applicant):
    def eligible(self):
        return self.marks >= 90


if __name__ == "__main__":
    students = [
        MeritApplicant("Mina", 93),
        Applicant("Kiran", 78),
        MeritApplicant("Reva", 87),
    ]
    print([s.name for s in sorted(students, key=lambda s: -s.marks) if s.eligible()])
    try:
        Applicant("Invalid", -1)
    except ValueError as error:
        print("Rejected:", error)
