import { useState } from 'react';
import { CheckCircle2, Search, Shield, Users } from 'lucide-react';
import { updateUserRoleAndAccess } from '../../lib/logisticsService';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { GLOBAL_HUBS, UserProfile, UserRole, UserStatus } from '../../types/logistics';

interface UsersManagerProps {
  users: UserProfile[];
  currentUserUid: string;
}

export function UsersManager({ users, currentUserUid }: UsersManagerProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [savingUid, setSavingUid] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.hubCode.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const handleUpdate = async (
    target: UserProfile,
    nextRole: UserRole,
    nextStatus: UserStatus,
    nextHub: string
  ) => {
    setSavingUid(target.uid);
    setNotice(null);
    try {
      await updateUserRoleAndAccess({
        targetUser: target,
        role: nextRole,
        status: nextStatus,
        hubCode: nextHub,
        department:
          nextRole === 'admin'
            ? 'Global Control Tower'
            : nextRole === 'operator'
            ? 'Hub Operations'
            : 'Shipper Account',
      });
      setNotice(`Updated permissions for ${target.displayName} (${nextRole}, ${nextStatus}).`);
    } finally {
      setSavingUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user by name, email, or hub..."
            className="w-full pl-10 pr-3 py-2 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-900"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-md">
          {(['all', 'admin', 'operator', 'customer'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                roleFilter === r
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {r === 'all' ? `All Users (${users.length})` : r}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Users className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="text-sm font-bold text-neutral-900">No users found</h3>
            <p className="text-xs text-neutral-500">
              Users appear here automatically when they sign in to the logistics portal.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">Hub Assignment</th>
                  <th className="py-3 px-4">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs">
                {filtered.map((u) => {
                  const isRootAdmin =
                    u.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
                  const isSelf = u.uid === currentUserUid;
                  const disabledRole = isRootAdmin || isSelf || savingUid === u.uid;

                  return (
                    <tr key={u.uid} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-neutral-900">{u.displayName}</span>
                          {isRootAdmin && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D40511]">
                              <Shield className="w-3 h-3" />
                              Primary Admin
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 text-neutral-700">{u.department}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={disabledRole}
                          onChange={(e) =>
                            handleUpdate(
                              u,
                              e.target.value as UserRole,
                              u.status,
                              u.hubCode
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-medium border border-neutral-300 rounded bg-white disabled:opacity-60"
                        >
                          <option value="customer">Customer</option>
                          <option value="operator">Operator</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.hubCode}
                          disabled={savingUid === u.uid}
                          onChange={(e) =>
                            handleUpdate(u, u.role, u.status, e.target.value)
                          }
                          className="px-2.5 py-1.5 text-xs font-mono border border-neutral-300 rounded bg-white disabled:opacity-60"
                        >
                          <option value="UNASSIGNED">UNASSIGNED</option>
                          {GLOBAL_HUBS.map((h) => (
                            <option key={h.code} value={h.code}>
                              {h.code}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          disabled={isRootAdmin || isSelf || savingUid === u.uid}
                          onClick={() =>
                            handleUpdate(
                              u,
                              u.role,
                              u.status === 'active' ? 'suspended' : 'active',
                              u.hubCode
                            )
                          }
                          className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors disabled:opacity-50 cursor-pointer ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'bg-red-50 text-[#D40511] hover:bg-red-100'
                          }`}
                        >
                          {u.status === 'active' ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
