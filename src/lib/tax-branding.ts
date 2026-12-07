// Colours observed on public authority websites, not an endorsed official brand manual.
export const taxBrandingSources: Record<string, { url: string; checkedOn: string }> = {
  ci: { url: "https://www.dgi.gouv.ci/", checkedOn: "2026-12-07" },
  sn: { url: "https://www.dgid.sn/", checkedOn: "2026-12-07" },
  bj: { url: "https://www.impots.bj/", checkedOn: "2026-12-07" },
  tg: { url: "https://www.otr.tg/", checkedOn: "2026-12-07" },
  cm: { url: "https://www.impots.cm/", checkedOn: "2026-12-07" },
  gh: { url: "https://gra.gov.gh/", checkedOn: "2026-12-07" },
  ke: { url: "https://www.kra.go.ke/", checkedOn: "2026-12-07" },
  za: { url: "https://www.sars.gov.za/", checkedOn: "2026-12-07" },
  bw: { url: "https://www.burs.org.bw/", checkedOn: "2026-12-07" },
  gn: { url: "https://dgi.gov.gn/", checkedOn: "2026-12-07" },
  eg: { url: "https://www.eta.gov.eg/", checkedOn: "2026-12-07" },
  sl: { url: "https://www.nra.gov.sl/", checkedOn: "2026-12-07" },
  gm: { url: "https://www.gra.gm/", checkedOn: "2026-12-07" },
  mr: { url: "https://www.impots.gov.mr/", checkedOn: "2026-12-07" },
  lr: { url: "https://revenue.lra.gov.lr/", checkedOn: "2026-12-07" },
  tz: { url: "https://www.tra.go.tz/", checkedOn: "2026-12-07" },
  bi: { url: "https://www.obr.bi/", checkedOn: "2026-12-07" },
  ml: { url: "https://www.dgi.gouv.ml/", checkedOn: "2026-12-07" },
  ug: { url: "https://www.ura.go.ug/", checkedOn: "2026-12-07" },
  zw: { url: "https://www.zimra.co.zw/", checkedOn: "2026-12-07" },
  zm: { url: "https://www.zra.org.zm/", checkedOn: "2026-12-07" },
  rw: { url: "https://www.rra.gov.rw/", checkedOn: "2026-12-07" },
  ao: { url: "https://agt.minfin.gov.ao/", checkedOn: "2026-12-07" },
  sd: { url: "https://www.tax.gov.sd/", checkedOn: "2026-12-07" },
  mw: { url: "https://www.mra.mw/", checkedOn: "2026-12-07" },
  na: { url: "https://www.namra.org.na/", checkedOn: "2026-12-07" },
  mu: { url: "https://www.mra.mu/", checkedOn: "2026-12-07" },
  sc: { url: "https://src.gov.sc/", checkedOn: "2026-12-07" },
  ls: { url: "https://www.rsl.org.ls/", checkedOn: "2026-12-07" },
  ss: { url: "https://nra.gov.ss/", checkedOn: "2026-12-07" },
};

// A country's verified palette is shared across all pages in that country context.
export function taxThemeForPath(pathname: string, selectedCountry: string | null = null): string {
  if (pathname === "/") return "ci";
  const code = /^\/pays\/([a-z]{2})(?:\/|$)/.exec(pathname)?.[1] ?? selectedCountry?.toLowerCase() ?? "ci";
  return code && taxBrandingSources[code] ? code : "default";
}