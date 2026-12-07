import { useApiData } from '../hooks/useApiData';
import { userApi } from '../api/userApi';
import { PageHeader, StatGrid, StatCard, Card } from '../components/AdminUI';

function UsersPage() {
  const { data: users, loading, error } = useApiData(userApi.getAll);

  if (loading) {
    return <div className="p-4 text-ink-500 sm:p-6 lg:p-8">Loading users...</div>;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-700 font-semibold">Something went wrong</h2>
          <p className="text-red-600 text-sm mt-1">{error.message || 'Failed to load users'}</p>
        </div>
      </div>
    );
  }

  const list = users || [];

  const now = new Date();
  const joinedThisMonth = list.filter((u) => {
    if (!u.createdAt) return false;
    const d = new Date(u.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const withMobile = list.filter((u) => u.mobile && u.mobile.trim() !== '').length;
  const withAddress = list.filter((u) => u.address && u.address.trim() !== '').length;

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric',
        })
      : '—';

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageHeader
        icon="👥"
        title="Users"
        subtitle="Citizens registered on the platform"
        tone="violet"
      />

      <StatGrid columns={4}>
        <StatCard icon="👥" label="Total Users" value={list.length} tone="violet" />
        <StatCard icon="🆕" label="Joined This Month" value={joinedThisMonth} tone="green" />
        <StatCard icon="📱" label="With Mobile" value={withMobile} tone="teal" />
        <StatCard icon="📍" label="With Address" value={withAddress} tone="blue" />
      </StatGrid>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-soft text-ink-500 text-left">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell">Email</th>
              <th className="px-4 py-3 font-medium">Mobile</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Address</th>
              <th className="hidden px-4 py-3 font-medium text-right md:table-cell">Joined</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-400">
                  No users registered yet.
                </td>
              </tr>
            ) : (
              list.map((u) => (
                <tr key={u.citizenId} className="border-t border-surface-border hover:bg-surface-soft transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                                   bg-iris-100 text-[13px] font-bold text-iris-600"
                        aria-hidden="true"
                      >
                        {(u.name || 'C').charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-ink-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-600 sm:table-cell">{u.email}</td>
                  <td className="px-4 py-3 text-ink-600">{u.mobile || '—'}</td>
                  <td className="hidden max-w-xs truncate px-4 py-3 text-ink-600 lg:table-cell">{u.address || '—'}</td>
                  <td className="hidden px-4 py-3 text-right text-ink-600 md:table-cell">{formatDate(u.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export default UsersPage;
