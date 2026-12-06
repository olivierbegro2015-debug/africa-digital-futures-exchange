import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Header display only; the back-office layout and RLS enforce access.
export function useIsStaff(userId: string | undefined) {
  const [staff, setStaff] = useState(false);
  useEffect(() => {
    if (!userId) { setStaff(false); return; }
    supabase.rpc("is_staff", { _user_id: userId }).then(({ data }) => setStaff(Boolean(data)));
  }, [userId]);
  return staff;
}
