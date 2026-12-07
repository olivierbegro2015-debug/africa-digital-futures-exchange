export function isPublicOfflinePath(pathname: string, search = ""): boolean {
  return search === "" && /^(?:\/|\/(?:tarifs|tutoriels|parcours|services|pays)\/?|\/pays\/[a-z]{2})$/.test(pathname);
}

// Workbox serializes this function: keep it self-contained, with no closure imports.
export function matchHashedAsset({ url }: { url: URL }): boolean {
  if (url.origin !== self.location.origin || url.search !== '' || url.pathname.length > 256 || !url.pathname.startsWith('/assets/')) return false;
  const filename = url.pathname.slice(8);
  const dot = filename.lastIndexOf('.');
  if (dot < 10 || !['js','css','png'].includes(filename.slice(dot+1))) return false;
  const stem = filename.slice(0,dot);
  if (!/^[a-zA-Z0-9_.-]+$/.test(stem)) return false;
  const lastDot = stem.lastIndexOf('.');
  const lastPossibleDelimiter = stem.length - 9;
  for (let i = 1; i <= lastPossibleDelimiter; i++) {
    if ((stem[i] === '-' || stem[i] === '.') && i >= lastDot) return true;
  }
  return false;
}

export function shouldRegisterAppWorker(input: { production: boolean; framed: boolean; hostname: string; search: string }): boolean {
  const host = input.hostname.toLowerCase();
  const previewHost = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /^project--.+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /(?:^|\.)(?:lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host);
  return input.production && !input.framed && !previewHost && new URLSearchParams(input.search).get("sw") !== "off";
}