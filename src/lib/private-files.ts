import { supabase } from "@/integrations/supabase/client";

// Each open performs an authenticated read against current storage policies.
// Never issue a transferable storage credential for client/staff/agent viewing.
export async function openPrivateFile(path: string): Promise<void> {
  const tab = window.open("about:blank", "_blank");
  if (!tab) throw new Error("Document window unavailable");
  tab.opener = null;
  try {
    const { data, error } = await supabase.storage.from("case-documents").download(path, { cacheNonce: crypto.randomUUID() }, { cache: "no-store" });
    if (error || !data) throw new Error("Document unavailable");
    if (!["application/pdf", "image/jpeg", "image/png"].includes(data.type)) {
      throw new Error("Unsupported document format");
    }
    const url = URL.createObjectURL(data);
    tab.location.replace(url);
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    tab.close();
    throw error;
  }
}