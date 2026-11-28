import { requireAdmin } from '@/lib/auth';
import { setStaffActive, setStaffRole } from '../../actions';
import type { Profile } from '@/lib/auth';

export const metadata = { title: 'Staff' };

export default async function StaffPage() {
  const { sb, user } = await requireAdmin();
  const { data } = await sb.from('profiles').select('id,email,full_name,role,is_active').order('created_at');
  const people = (data ?? []) as Profile[];
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Team</p><h1 className="font-display mt-3 text-5xl">Staff</h1></div>
      <div className="rounded-2xl border-2 border-dashed border-ink/30 bg-paper p-5 text-sm">
        <p className="font-bold">How to add a staff member</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink/70">
          <li>In Supabase open <b>Authentication → Users → Add user → Create new user</b> (tick Auto Confirm User).</li>
          <li>They appear below as <b>staff</b>. Staff can handle orders only; make someone <b>admin</b> to let them manage the menu and settings.</li>
        </ol>
      </div>
      <div className="space-y-3">
        {people.map((p) => {
          const me = p.id === user.id;
          return (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-paper p-4">
              <div><p className="font-bold">{p.email}{me && <span className="ml-2 text-xs font-semibold text-ink/50">(you)</span>}</p>
                <p className="text-sm text-ink/60">{p.role === 'admin' ? 'Admin' : 'Staff'} · {p.is_active ? 'Active' : 'Deactivated'}</p></div>
              {!me && (
                <div className="flex items-center gap-2">
                  <form action={setStaffRole}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="role" value={p.role === 'admin' ? 'staff' : 'admin'} />
                    <button className="btn btn-outline !py-1.5">{p.role === 'admin' ? 'Make staff' : 'Make admin'}</button></form>
                  <form action={setStaffActive}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="value" value={String(!p.is_active)} />
                    <button className="btn btn-outline !py-1.5">{p.is_active ? 'Deactivate' : 'Activate'}</button></form>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
