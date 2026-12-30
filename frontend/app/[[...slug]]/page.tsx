import { notFound } from "next/navigation";
import Workstation from "../../components/Workstation";
import BrowserLab from "../../components/BrowserLab";
import Landing from "../../components/Landing";
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const [section, id, extra] = (await params).slug || [];
  const browserOnly = Boolean(process.env.VERCEL && !process.env.API_ORIGIN);
  if (section === "browser" && !id) return <BrowserLab section="dashboard" />;
  if (!section) return <Landing browserOnly={browserOnly} />;
  if (
    extra ||
    !"dashboard investigations analyze results forensics metadata provenance compare live models research datasets reports jobs api-playground settings docs about"
      .split(" ")
      .includes(section)
  )
    notFound();
  if (browserOnly) return <BrowserLab section={section} id={id} />;
  return <Workstation section={section} id={id} />;
}
