import { toast } from 'sonner'
import { useUsers, useSetUserRole } from '../../api/users.js'
import { useAuth } from '../../context/AuthProvider.jsx'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

export default function ManageUsers() {
  const { user: me } = useAuth()
  const { data: users = [], isLoading } = useUsers()
  const setRole = useSetUserRole()
  const pager = usePagination(users)

  const change = (id, role) =>
    setRole.mutate(
      { id, role },
      {
        onSuccess: () => toast.success(`Role updated to ${role}`),
        onError: (err) => toast.error(err.response?.data?.message || 'Could not update role'),
      },
    )

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Manage users</p>
      <h1 className="font-display text-4xl">Customers & staff</h1>
      <p className="mt-3 text-sm text-cream/60">
        Promote a customer to staff to give them access to the orders and reservations boards. There is only one
        owner — that role can&apos;t be assigned.
      </p>

      {isLoading ? (
        <div className="mt-8"><SkeletonRows count={6} className="h-12" /></div>
      ) : (
        <>
        <div className="mt-8 flex justify-end">
          <PageSizeSelect {...pager} />
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-cream/10">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-ink-soft text-xs uppercase tracking-wide text-cream/50">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {pager.pageItems.map((u) => (
                <tr key={u._id} className="border-t border-cream/10">
                  <td className="px-4 py-3">
                    <p className="text-cream">{u.name || '—'}</p>
                    <p className="text-cream/50">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-cream/60">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {u.role === 'admin' ? (
                      <span className="rounded-full bg-saffron/15 px-3 py-1 text-xs text-saffron">Owner</span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => change(u._id, e.target.value)}
                        disabled={setRole.isPending || u._id === me._id}
                        aria-label={`Role for ${u.email}`}
                        className="rounded-lg border border-cream/20 bg-ink px-3 py-1.5 text-sm"
                      >
                        <option value="customer">Customer</option>
                        <option value="staff">Staff</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationControls {...pager} />
        </>
      )}
    </main>
  )
}
