export function isPublicOfflinePath(pathname: string, search = ""): boolean {
  return search === "" && /^(?:\/|\/(?:tarifs|tutoriels|parcours|services|pays)\/?|\/pays\/[a-z]{2})$/.test(pathname);
}

export function shouldRegisterAppWorker(input: { production: boolean; framed: boolean; hostname: string; search: string }): boolean {
  const host = input.hostname.toLowerCase();
  const previewHost = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /^project--.+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /(?:^|\.)(?:lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host);
  return input.production && !input.framed && !previewHost && new URLSearchParams(input.search).get("sw") !== "off";
}