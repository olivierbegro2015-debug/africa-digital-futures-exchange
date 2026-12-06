import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/back-office")({
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" });
    const { data } = await supabase.rpc("is_staff", { _user_id: u.user.id });
    if (!data) throw redirect({ to: "/espace" });
  },
  head: () => ({ meta: [{ title: "Back-office — E-DFE" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Link to="/back-office" className="text-xs font-semibold uppercase tracking-widest text-accent">Back-office équipe</Link>
      <Outlet />
    </div>
  ),
});
