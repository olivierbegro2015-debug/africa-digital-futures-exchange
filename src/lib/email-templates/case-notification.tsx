import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

type Props = { brand?: string; title?: string; message?: string; company?: string; url?: string };
function CaseNotification({ brand = "E-DFE", title = "Votre dossier fiscal", message = "Votre dossier a été mis à jour.", company = "Votre entreprise", url }: Props) {
  return <Html lang="fr"><Head /><Preview>{title} — {brand}</Preview><Body style={body}><Container style={container}>
    <Text style={logo}>{brand} · LEGALIS AFRICA</Text>
    <Heading style={heading}>{title}</Heading><Text>{company}</Text><Text style={paragraph}>{message}</Text>
    {url ? <Button href={url} style={button}>Consulter le dossier sécurisé</Button> : null}
    <Text style={footer}>Service privé d’accompagnement fiscal LEGALIS AFRICA. Les décisions officielles appartiennent à l’administration fiscale.</Text>
  </Container></Body></Html>;
}
export const template = {
  component: CaseNotification,
  subject: (data) => `${data['brand'] || "E-DFE"} — ${data['title'] || "Dossier mis à jour"}`,
  displayName: "Notifications de dossier — client et équipe",
  previewData: { brand: "E-DFE", title: "Complément demandé", company: "Entreprise exemple", message: "Un complément est nécessaire. Consultez votre dossier pour connaître les pièces attendues.", url: "https://africa-digital-futures-exchange.lovable.app/dossiers" },
} satisfies TemplateEntry;
const body = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#263242" };
const container = { padding: "32px 24px", maxWidth: "560px" };
const logo = { fontFamily: "Georgia, serif", color: "#19452f", fontSize: "20px" };
const heading = { fontFamily: "Georgia, serif", fontSize: "28px", lineHeight: "1.25" };
const paragraph = { lineHeight: "1.6" };
const button = { backgroundColor: "#19452f", color: "#ffffff", padding: "14px 20px", borderRadius: "6px" };
const footer = { fontSize: "12px", color: "#596579", marginTop: "28px", lineHeight: "1.5" };