import { useApiData } from '../hooks/useApiData';
import { reportsApi } from '../api/reportsApi';
import { PageHeader, StatGrid, StatCard, Card } from '../components/AdminUI';

function ReportsPage() {
  const { data: summary, loading: sL, error: sE } = useApiData(reportsApi.getSummary);
  const { data: breakdown, loading: bL, error: bE } = useApiData(reportsApi.getBreakdown);
  const { data: transactions } = useApiData(reportsApi.getTransactions);

  if (sL || bL) return <div className="p-4 text-ink-500 sm:p-6 lg:p-8">Loading reports...</div>;

  const error = sE || bE;
  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="card p-6 max-w-md bg-red-50 border-red-200">
          <h2 className="text-red-700 text-lg font-bold mb-2">Couldn't load reports</h2>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageHeader
        icon="📊"
        title="Reports"
        subtitle="Live analytics from JPQL aggregation queries"
        tone="amber"
      />

      <StatGrid columns={4}>
        <StatCard icon="📦" label="Total Categories" value={summary.totalCategories} tone="amber" />
        <StatCard icon="✅" label="Active" value={summary.activeCategories} tone="green" />
        <StatCard icon="💰" label="Avg Price / kg" value={`₹${summary.averagePricePerKg}`} tone="teal" />
        <StatCard
          icon="📈"
          label="Price Range"
          value={`₹${summary.lowestPrice} – ₹${summary.highestPrice}`}
          tone="blue"
        />
      </StatGrid>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <ExtremeCard
          icon="⬆️"
          label="Highest Priced"
          name={summary.highestPricedCategory}
          price={summary.highestPrice}
          tone="rose"
        />
        <ExtremeCard
          icon="⬇️"
          label="Lowest Priced"
          name={summary.lowestPricedCategory}
          price={summary.lowestPrice}
          tone="brand"
        />
      </div>

      <Card>
        <div className="px-6 py-3 bg-surface-soft border-b border-surface-border">
          <h2 className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Price Tier Breakdown
          </h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="text-left">
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Price / kg</th>
              <th className="hidden px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider sm:table-cell">Tier</th>
              <th className="px-6 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {breakdown.map((item) => (
              <tr key={item.id} className="hover:bg-surface-soft transition-colors">
                <td className="px-6 py-3 text-sm font-semibold text-ink-900">{item.name}</td>
                <td className="px-6 py-3 text-sm font-bold text-accent-700">
                  ₹{item.pricePerKg}
                </td>
                <td className="hidden px-6 py-3 sm:table-cell"><TierBadge tier={item.priceTier} /></td>
                <td className="px-6 py-3"><ActiveBadge active={item.active} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <TransactionReport transactions={transactions} />
    </div>
  );
}

/**
 * Payment transaction record — every simulated payment, newest first, with a
 * revenue total. Fed by GET /api/admin/reports/transactions (ROLE_ADMIN only).
 */
function TransactionReport({ transactions }) {
  const list = transactions || [];
  const totalRevenue = list
    .filter((t) => t.status === "SUCCESS")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <Card className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border bg-surface-soft px-6 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
          Payment Transactions
        </h2>
        <div className="text-sm font-bold text-brand-700">
          Total revenue: ₹{totalRevenue.toFixed(2)}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-ink-400">
          No payments recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left">
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Txn ID</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Citizen</th>
                <th className="hidden px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400 md:table-cell">Category</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Amount</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Method</th>
                <th className="hidden px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink-400 sm:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {list.map((t) => (
                <tr key={t.paymentId} className="hover:bg-surface-soft transition-colors">
                  <td className="px-6 py-3 font-mono text-[12px] text-ink-500">{t.transactionId}</td>
                  <td className="px-6 py-3 text-sm font-semibold text-ink-900">{t.citizenName || "—"}</td>
                  <td className="hidden px-6 py-3 text-sm text-ink-600 md:table-cell">{t.categoryName || "—"}</td>
                  <td className="px-6 py-3 text-sm font-bold text-brand-700">₹{Number(t.amount).toFixed(2)}</td>
                  <td className="px-6 py-3"><MethodBadge method={t.method} /></td>
                  <td className="hidden px-6 py-3 text-[13px] text-ink-500 sm:table-cell">{fmtDate(t.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

const METHOD_STYLES = {
  UPI:  "bg-accent-100 text-accent-700",
  CARD: "bg-iris-100 text-iris-600",
  CASH: "bg-brand-100 text-brand-800",
};

function MethodBadge({ method }) {
  const cls = METHOD_STYLES[method] || "bg-slate-100 text-ink-600";
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}>
      {method || "—"}
    </span>
  );
}

// Full class strings, not interpolated — Tailwind only keeps what it can
// literally see in the source.
const EXTREME_TONES = {
  rose:  { tile: 'bg-rose-100',  price: 'text-rose-700' },
  brand: { tile: 'bg-brand-100', price: 'text-brand-700' },
};

function ExtremeCard({ icon, label, name, price, tone = 'brand' }) {
  const t = EXTREME_TONES[tone] || EXTREME_TONES.brand;
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${t.tile}`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-400">
          {label}
        </div>
        <div className="mt-0.5 truncate text-[17px] font-extrabold text-ink-900">
          {name}
        </div>
        <div className={`mt-0.5 text-[13px] font-bold ${t.price}`}>
          ₹{price} / kg
        </div>
      </div>
    </div>
  );
}

const TIER_STYLES = {
  HIGH:    'bg-rose-100 text-rose-800',
  MEDIUM:  'bg-amber-100 text-amber-800',
  LOW:     'bg-brand-100 text-brand-800',
  UNKNOWN: 'bg-slate-100 text-ink-600',
};

function TierBadge({ tier }) {
  const cls = TIER_STYLES[tier] || TIER_STYLES.UNKNOWN;
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}
    >
      {tier}
    </span>
  );
}

function ActiveBadge({ active }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
        active ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-ink-600'
      }`}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

export default ReportsPage;
