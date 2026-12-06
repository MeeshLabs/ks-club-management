-- Views for the dashboard. Tested on PostgreSQL 16 with sample data (voided payments and income are
-- excluded, an overpayment shows as credit, per-month totals add up). Apply as a custom drizzle migration:
--   pnpm --filter @ks/api exec drizzle-kit generate --custom --name=views
-- then paste this file's contents into the generated .sql.
-- Before go-live, compare the results with the Excel workbook for every month.

-- What each member still owes: charges minus allocations of non-voided payments.
CREATE OR REPLACE VIEW member_balances AS
SELECT
  m.id AS member_id,
  m.name,
  COALESCE(c.charged, 0)   AS charged,
  COALESCE(a.allocated, 0) AS allocated,
  COALESCE(c.charged, 0) - COALESCE(a.allocated, 0) AS outstanding,
  COALESCE(p.paid, 0) - COALESCE(a.allocated, 0)    AS credit
FROM members m
LEFT JOIN (SELECT member_id, SUM(amount) AS charged FROM charges GROUP BY member_id) c ON c.member_id = m.id
LEFT JOIN (
  SELECT p.member_id, SUM(pa.amount) AS allocated
  FROM payment_allocations pa JOIN payments p ON p.id = pa.payment_id
  WHERE p.voided_at IS NULL GROUP BY p.member_id
) a ON a.member_id = m.id
LEFT JOIN (
  SELECT member_id, SUM(amount) AS paid FROM payments WHERE voided_at IS NULL GROUP BY member_id
) p ON p.member_id = m.id;

-- Money in / out per calendar month. Closing balance is computed in the API as
-- opening balance + running sum of (fees + income - expenses).
CREATE OR REPLACE VIEW club_monthly_totals AS
SELECT to_char(d, 'YYYY-MM') AS period,
       SUM(fees)    AS fees,
       SUM(income)  AS income,
       SUM(expense) AS expense
FROM (
  SELECT received_on AS d, amount AS fees, 0::numeric AS income, 0::numeric AS expense
    FROM payments WHERE voided_at IS NULL
  UNION ALL
  SELECT received_on, 0, amount, 0 FROM club_income WHERE voided_at IS NULL
  UNION ALL
  SELECT paid_on, 0, 0, amount FROM expenses WHERE voided_at IS NULL
) x
GROUP BY 1;
