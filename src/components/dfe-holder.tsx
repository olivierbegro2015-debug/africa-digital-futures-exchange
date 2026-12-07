import { Link } from "@tanstack/react-router";
import photo from "@/assets/entrepreneur-document-fiscal.jpg.asset.json";

// Smiling entrepreneur holding their tax registration document (home + every country page).
export function DfeHolder({ brand = "E-DFE", taxId = "document fiscal" }: { brand?: string; taxId?: string }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="grid items-center gap-10 overflow-hidden rounded-xl bg-card ring-1 ring-border lg:grid-cols-2">
        <img src={photo.url} alt="Entrepreneur souriant tenant son document fiscal" width={1536} height={1024} loading="lazy" className="aspect-[3/2] h-full w-full object-cover" />
        <div className="p-8 lg:pr-12">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{brand}</p>
          <h2 className="mt-3 text-3xl font-semibold text-primary md:text-4xl">Votre {taxId} en main, l’esprit tranquille</h2>
          <p className="mt-4 text-muted-foreground">Nous préparons et suivons votre dossier en ligne jusqu’à la remise du document délivré par l’administration.</p>
          <Link to="/diagnostic" className="mt-8 inline-block rounded-md bg-accent px-6 py-3 font-semibold text-accent-foreground">Commencer mon diagnostic</Link>
        </div>
      </div>
    </section>
  );
}
