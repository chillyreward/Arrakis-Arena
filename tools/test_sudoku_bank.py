import json, os, random, sys, unittest
sys.path.insert(0, os.path.dirname(__file__))
import sudoku_bank as sb

SOLVED = "534678912672195348198342567859761423426853791713924856961537284287419635345286179"
PUZ = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"


class Tests(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(sb.count_solutions([int(c) for c in PUZ]), 1)
        self.assertEqual(sb.count_solutions([0] * 81, 3), 3)
        bad = [int(c) for c in PUZ]; bad[2] = 5
        self.assertEqual(sb.count_solutions(bad), 0)

    def test_random_solution_is_valid(self):
        g = sb.random_solution(random.Random(1))
        for u in sb.UNITS:
            self.assertEqual(sorted(g[i] for i in u), list(range(1, 10)))

    def test_dig_keeps_uniqueness(self):
        rng = random.Random(3)
        p = sb.dig(sb.random_solution(rng), rng, 30)
        self.assertEqual(sb.count_solutions(p, 2), 1)
        self.assertLessEqual(sum(1 for v in p if v), 40)

    def test_grade_of_a_known_easy_puzzle(self):
        self.assertEqual(sb.grade([int(c) for c in PUZ]), "singles")

    def test_bank_is_deterministic(self):
        a = sb.build(2, 11); b = sb.build(2, 11)
        self.assertEqual(a, b)
        for grade, items in a.items():
            for it in items:
                p = [int(c) for c in it["puzzle"]]
                self.assertEqual(sb.count_solutions(p, 2), 1)
                self.assertEqual(sb.grade(p), grade)


if __name__ == "__main__":
    unittest.main()
