import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/** CMT 302 Advanced Databases and the Databases track. Query results are recomputed in tests/school.test.ts. */
const TABLES = `
members                       contributions
id | name   | joined          id | member_id | amount
---+--------+--------         ---+-----------+-------
 1 | Amani  | 2026-01          1 |         1 |   500
 2 | Baraka | 2026-02          2 |         1 |   700
 3 | Chebet | 2026-03          3 |         2 |   300`;

const L: Lesson[] = [
  {
    id: "sql-1", title: "Tables and keys", blurb: "The relational model in one page.",
    steps: [
      read("Relations", "A relational database stores data in **tables** (relations): rows are records, columns are attributes. A **primary key** identifies each row uniquely. A **foreign key** in one table points at a primary key in another, which is how tables relate. The database enforces both, so a contribution cannot point at a member who does not exist.\n\nThe chama tables used in this Path:", { code: [code("text", TABLES, "A tiny chama database")] }),
      quiz("In contributions, what is member_id?", ["A foreign key referencing members.id", "The primary key of contributions", "A copy of the member's name", "An index"], 0, "It points at the member who made the contribution; the database rejects ids that are not in members."),
      quiz("Why not store the member's name in every contributions row instead?", ["It duplicates data, so a name change must be made in many places and can go inconsistent", "Names are too long for SQL", "Foreign keys are faster to type", "Text cannot be joined"], 0, "Redundancy invites update anomalies. Normalisation (lesson 4) is the formal version of this idea.", undefined, true),
      type("What do we call a column (or set of columns) that uniquely identifies each row? Two words.", ["primary key", "Primary key", "primary-key"], "Every table should have a primary key.", ["It is the main key."]),
    ],
  },
  {
    id: "sql-2", title: "Querying", blurb: "SELECT, WHERE, GROUP BY, and the order SQL really runs in.",
    steps: [
      read("A query", "A SELECT describes the result you want; the database decides how to get it.", { code: [code("sql", `
SELECT member_id, SUM(amount) AS total
FROM contributions
WHERE amount >= 300
GROUP BY member_id
HAVING SUM(amount) > 400
ORDER BY total DESC;`, "Total per member, only members above 400")] }),
      read("The logical order", "SQL is written SELECT first, but it is **evaluated** in this order: **FROM** (and joins) → **WHERE** (filter rows) → **GROUP BY** → **HAVING** (filter groups) → **SELECT** (compute columns) → **ORDER BY** → **LIMIT**. This explains the classic errors: you cannot use a SELECT alias in WHERE (it does not exist yet), and you filter on aggregates with HAVING, not WHERE."),
      quiz("What does the query above return for the chama data?", ["One row: member 1 with total 1200", "Two rows: 1 with 1200 and 2 with 300", "Three rows", "No rows"], 0, "Member 1 totals 500 + 700 = 1,200, above 400. Member 2 totals 300, which HAVING removes.", ["Group first, then apply HAVING."], true),
      order("Put the clauses in the order the database evaluates them.", ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY"], "Rows are found, filtered, grouped, groups filtered, columns computed, then sorted.", ["SELECT is not first."]),
      quiz("Why does `WHERE SUM(amount) > 400` fail?", ["WHERE filters rows before grouping, so no SUM exists yet; use HAVING", "SUM needs a GROUP BY name", "WHERE cannot use numbers", "It works fine"], 0, "Aggregates exist only after GROUP BY. HAVING filters groups."),
    ],
  },
  {
    id: "sql-3", title: "Joins", blurb: "INNER versus LEFT, counted row by row.",
    steps: [
      read("Joining", "A **join** pairs rows from two tables on a condition. **INNER JOIN** keeps only pairs that match. **LEFT JOIN** keeps every row of the left table, filling the right side with NULL when nothing matches. That difference is where reports silently lose people.", { code: [code("sql", `
SELECT m.name, COUNT(c.id) AS n
FROM members m
LEFT JOIN contributions c ON c.member_id = m.id
GROUP BY m.name;`, "Contributions per member, including members with none")] }),
      quiz("SELECT * FROM members m INNER JOIN contributions c ON c.member_id = m.id. How many rows?", ["3", "4", "2", "9"], 0, "One row per matching pair: Amani twice, Baraka once. Chebet has no contributions and disappears.", undefined, true),
      quiz("The same with LEFT JOIN. How many rows?", ["4", "3", "6", "9"], 0, "The three matches plus Chebet with NULLs on the contributions side.", undefined, true),
      quiz("In the GROUP BY query above, what is n for Chebet?", ["0", "1", "NULL", "The row is missing"], 0, "COUNT(c.id) counts non-NULL values, and Chebet's only row has c.id NULL. COUNT(*) would wrongly give 1."),
      quiz("Without any ON condition (a CROSS JOIN), how many rows do members and contributions give?", ["9", "3", "6", "0"], 0, "Every member paired with every contribution: 3 × 3 = 9. Forgetting a join condition is how queries suddenly return millions of rows."),
    ],
  },
  {
    id: "sql-4", title: "Normalisation", blurb: "Functional dependencies and the normal forms, with one messy table.",
    steps: [
      read("Dependencies", "A **functional dependency** X → Y means: if two rows agree on X, they agree on Y. In a table (student_id, unit_code, student_name, unit_title, grade) with key (student_id, unit_code): student_id → student_name, unit_code → unit_title, and (student_id, unit_code) → grade.\n\n**1NF**: atomic values, no repeating groups. **2NF**: 1NF, and no non-key column depends on **part** of a composite key. **3NF**: 2NF, and no non-key column depends on another non-key column (no transitive dependency). **BCNF**: every determinant is a candidate key."),
      quiz("Which normal form does that student-unit table break first?", ["2NF: student_name depends on only part of the key", "1NF", "3NF only", "It is already in BCNF"], 0, "student_name depends on student_id alone, a part of the composite key. Split into students, units and enrolments(student_id, unit_code, grade).", undefined, true),
      quiz("A table (emp_id, dept_id, dept_name) with key emp_id. emp_id → dept_id and dept_id → dept_name. Which form is violated?", ["3NF (a transitive dependency)", "2NF", "1NF", "None"], 0, "dept_name depends on dept_id, which is not a key. Move departments to their own table."),
      quiz("Why might a data warehouse deliberately denormalise?", ["To make read-heavy analytical queries faster with fewer joins", "Normal forms are not allowed in warehouses", "To save disk space", "To enforce constraints"], 0, "Star schemas trade update convenience for fast reads, which suits reporting (see CMT 445)."),
    ],
  },
  {
    id: "sql-5", title: "Indexes and transactions", blurb: "B+ trees, EXPLAIN, ACID, and the lost update.",
    steps: [
      read("Indexes", "Without an index, finding rows by a column means scanning the whole table: O(n). A **B+ tree index** keeps keys sorted in a wide, shallow tree, so lookups and range scans are O(log n) and touch only a few disk pages. Indexes cost space and slow down writes, so add them for the columns you filter, join and sort on. `EXPLAIN ANALYZE` (PostgreSQL) shows whether a query used an index (Index Scan) or read everything (Seq Scan)."),
      read("Transactions", "A **transaction** groups statements so they succeed or fail together. **ACID**: **Atomicity** (all or nothing), **Consistency** (constraints hold), **Isolation** (concurrent transactions do not see each other's half-done work, to a chosen level), **Durability** (committed means saved, even after a crash).\n\nThe classic bug without proper isolation: two people read a balance of 1,000, each adds 500, each writes 1,500. One deposit is lost: the **lost update**.", { code: [code("sql", `
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;   -- both happen, or (on error / ROLLBACK) neither`, "Atomic transfer")] }),
      quiz("Two deposits of 500 to a balance of 1,000 suffer a lost update. What balance is stored?", ["1,500", "2,000", "1,000", "500"], 0, "Both read 1,000 and both write 1,500, so one deposit vanishes. `UPDATE … SET balance = balance + 500` in one statement, or SELECT … FOR UPDATE, avoids it.", undefined, true),
      quiz("Which ACID property guarantees a committed transfer survives a power cut?", ["Durability", "Atomicity", "Isolation", "Consistency"], 0, "Durability: committed changes are on stable storage (via the write-ahead log) before COMMIT returns."),
      quiz("A table of 10 million rows is queried by email many times a second. What helps most?", ["An index on email", "More columns", "A bigger LIMIT", "Removing the primary key"], 0, "A B-tree on email turns a full scan into a few page reads."),
    ],
  },
  {
    id: "sql-6", title: "Window functions", blurb: "Ranks, running totals, and the difference between RANK and DENSE_RANK.",
    steps: [
      read("Windows", "A **window function** computes over a set of rows related to the current row **without collapsing them** the way GROUP BY does. `OVER (PARTITION BY … ORDER BY …)` defines the window.", { code: [code("sql", `
SELECT name, score,
       ROW_NUMBER() OVER (ORDER BY score DESC) AS row_no,
       RANK()       OVER (ORDER BY score DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY score DESC) AS dense,
       SUM(score)   OVER (ORDER BY score DESC) AS running
FROM results;`, "Three ways to rank, and a running total")] }),
      quiz("Scores are 90, 90, 80. What does RANK() give them?", ["1, 1, 3", "1, 1, 2", "1, 2, 3", "1, 2, 2"], 0, "Ties share a rank and RANK leaves a gap after them.", undefined, true),
      quiz("And DENSE_RANK()?", ["1, 1, 2", "1, 1, 3", "1, 2, 3", "2, 2, 1"], 0, "Ties share a rank and DENSE_RANK leaves no gap."),
      quiz("Which ranking gives 1, 2, 3 even with the tie?", ["ROW_NUMBER()", "RANK()", "DENSE_RANK()", "NTILE(3) only"], 0, "ROW_NUMBER numbers rows uniquely; which of the tied rows comes first is arbitrary unless you add a tie-breaker to ORDER BY."),
      type("Which clause splits the rows into separate windows, like a per-member running total? Two words.", ["PARTITION BY", "partition by"], "PARTITION BY member_id restarts the window for each member.", ["It partitions."]),
    ],
  },
];

export const SQL_PATH: Path = { id: "sql", name: "Databases and SQL", tagline: "CMT 302 and the Databases track: queries, joins, normal forms, indexes, transactions, windows.", lessons: L };
