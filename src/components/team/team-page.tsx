import { useState } from 'react';
import { Link, useRouter } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle, LogOut, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { teamLoginAddress } from '@/lib/team-login';
import { ADMIN_ID_ALIASES } from '@/apps/cms/lib/admin-login';
import TeamWorkspaceView from './team-workspace-view';
import { refreshTeamSession, useTeamSession } from '@/lib/team-session';
import { useEffect } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { createFirstTeamAccount, teamSetupOpen } from '@/lib/team-bootstrap.functions';

export default function TeamPage() {
  const { ready, member } = useTeamSession();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [setupOpen, setSetupOpen] = useState(false);
  const checkSetup = useServerFn(teamSetupOpen);
  const createFirst = useServerFn(createFirstTeamAccount);
  useEffect(() => { checkSetup().then(r => setSetupOpen(r.open)).catch(() => {}); }, [checkSetup]);

  async function setupFirst(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) { setError('Password minimal 8 karakter.'); return; }
    setBusy(true); setError('');
    try {
      const result = await createFirst({ data: { password } });
      if (!result.ok) throw new Error(result.error);
      const { error: authError } = await supabase.auth.signInWithPassword({ email: teamLoginAddress('nempoteam'), password });
      if (authError) throw new Error('Akun dibuat, tapi belum bisa masuk. Coba masuk lagi.');
      setSetupOpen(false); setPassword('');
      await refreshTeamSession();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Akun belum bisa dibuat.');
    } finally { setBusy(false); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const adminEmail = ADMIN_ID_ALIASES[username.trim().toLowerCase()];
      if (adminEmail) {
        const { error: adminError } = await supabase.auth.signInWithPassword({ email: adminEmail, password });
        if (adminError) throw new Error('ID atau password salah. Silakan coba lagi.');
        setPassword('');
        window.location.assign('/admin');
        return;
      }
      const { error: authError } = await supabase.auth.signInWithPassword({ email: teamLoginAddress(username), password });
      if (authError) throw new Error('ID atau password salah. Silakan coba lagi.');
      await refreshTeamSession();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Sesi masuk tidak tersedia. Silakan coba lagi.');
      const { data: membership } = await supabase.from('team_members').select('active').eq('user_id', user.id).maybeSingle();
      if (!membership?.active) {
        await supabase.auth.signOut();
        throw new Error('Akun ini belum memiliki akses ruang kerja tim.');
      }
      setPassword('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Tidak bisa masuk saat ini. Silakan coba lagi.');
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    await router.options.context.queryClient.cancelQueries();
    router.options.context.queryClient.clear();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) { setError('Belum bisa keluar. Silakan coba lagi.'); setBusy(false); return; }
    await refreshTeamSession();
    await router.navigate({ to: '/team', replace: true });
    setBusy(false);
  }

  return <main className="team-page flex min-h-dvh flex-col bg-background text-foreground">
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-5 py-5 sm:px-10">
      <Button asChild variant="ghost" className="px-0 text-muted-foreground">
        <Link to="/"><ArrowLeft />Kembali ke Beranda</Link>
      </Button>
      <img src="/Assets/Logo/nempo-new.webp" alt="Nempo Organizer" className="h-10 w-10 shrink-0 object-contain" />
    </header>
    <section className={`mx-auto flex min-w-0 w-full flex-1 flex-col ${member ? "max-w-[1400px] py-8 sm:py-10" : "max-w-[440px] justify-center py-12 sm:py-20"} px-4 sm:px-6`}>
      <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Users size={26} /></div>
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" />Ruang kerja bersama</div>
      <h1 className="text-4xl font-semibold leading-tight">Nempo Team<span className="text-primary">.</span></h1>
      <p className="mb-9 mt-3 text-sm leading-6 text-muted-foreground">{member ? `Selamat datang, ${member.name || 'Nempo Team'}.` : 'Bikin bareng. Tumbuh bareng.'}</p>
      {!ready ? <LoaderCircle className="animate-spin text-muted-foreground" aria-label="Memeriksa sesi" /> : member ? <>
        <div className="border-y border-border py-6"><p className="text-xs text-muted-foreground">ID tim</p><p className="mt-1 font-semibold">{member.username}</p></div>
        <TeamWorkspaceView />
        <Button variant="outline" disabled={busy} onClick={signOut} className="mt-6 h-12"><LogOut />Keluar</Button>
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      </> : setupOpen ? <form onSubmit={setupFirst} className="space-y-5">
        <p className="rounded-md border border-border bg-secondary px-3 py-3 text-sm">Belum ada akun tim. Buat akun pertama dengan ID <b>nempoteam</b>.</p>
        <div><label htmlFor="team-new-password" className="mb-2 block text-sm font-semibold">Password baru untuk nempoteam</label><input id="team-new-password" className="team-input" type={visible ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} required minLength={8} placeholder="Minimal 8 karakter" /></div>
        {error && <p role="alert" className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="h-12 w-full">{busy ? <LoaderCircle className="animate-spin" /> : <KeyRound />}Buat akun tim pertama</Button>
      </form> : <form onSubmit={submit} className="space-y-5">
        <label className="block"><span className="mb-2 block text-sm font-semibold">ID admin atau ID tim</span><input className="team-input" autoComplete="username" autoCapitalize="none" spellCheck={false} value={username} onChange={event => setUsername(event.target.value)} required /></label>
        <div><label htmlFor="team-password" className="mb-2 block text-sm font-semibold">Password</label><div className="relative"><input id="team-password" className="team-input pr-12" type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required placeholder="Masukkan password" /><Button type="button" variant="ghost" size="icon" title={visible ? 'Sembunyikan password' : 'Tampilkan password'} aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setVisible(value => !value)} className="absolute right-2 top-2 text-muted-foreground">{visible ? <EyeOff /> : <Eye />}</Button></div></div>
        {error && <p role="alert" className="rounded-md border border-destructive/25 bg-destructive/5 px-3 py-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="h-12 w-full justify-between px-4">{busy ? <LoaderCircle className="animate-spin" /> : <KeyRound />}<span>{busy ? 'Sedang masuk…' : 'Masuk ruang kerja'}</span><ArrowRight /></Button>
      </form>}
    </section>
    <footer className="flex items-center justify-between gap-3 border-t border-border px-5 py-5 text-xs text-muted-foreground sm:px-10"><span>Nempo Organizer</span><span>Garut, Jawa Barat</span></footer>
  </main>;
}