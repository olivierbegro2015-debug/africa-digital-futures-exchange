import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/back-office")({
  pendingMs: 0,
  pendingComponent: () => <section role="status" className="mx-auto max-w-7xl px-6 py-12 text-muted-foreground">Vérification de l’accès équipe…</section>,
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" });
    const { data } = await supabase.rpc("is_staff", { _user_id: u.user.id });
    if (!data) throw redirect({ to: "/espace" });
  },
  head: () => ({ meta: [{ title: "Back-office — E-DFE" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <nav className="flex flex-wrap gap-5 text-xs font-semibold uppercase tracking-widest">
        <Link to="/back-office" activeOptions={{ exact: true }} className="text-muted-foreground" activeProps={{ className: "text-accent!" }}>Dossiers</Link>
        <Link to="/back-office/pays" className="text-muted-foreground" activeProps={{ className: "text-accent!" }}>Pays</Link>
        <Link to="/back-office/equipe" className="text-muted-foreground" activeProps={{ className: "text-accent!" }}>Équipe</Link>
        <Link to="/back-office/paiements" className="text-muted-foreground" activeProps={{ className: "text-accent!" }}>Paiements</Link>
      </nav>
      <Outlet />
    </div>
  ),
});
