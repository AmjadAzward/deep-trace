import { notFound } from "next/navigation";
import Workstation from "../../components/Workstation";
import Landing from "../../components/Landing";
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const [section, id, extra] = (await params).slug || [];
  if (!section) return <Landing />;
  if (
    extra ||
    !"dashboard investigations analyze results forensics metadata provenance compare live models research datasets reports jobs api-playground settings docs about"
      .split(" ")
      .includes(section)
  )
    notFound();
  return <Workstation section={section} id={id} />;
}
