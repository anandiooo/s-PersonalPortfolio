import { Home, type Look } from "@/components/home/Home";

/** Temporary: the two home page looks side by side. Remove after the pick. */
const LOOKS: Look[] = ["detector", "read-along"];

export const metadata = { robots: { index: false, follow: false } };
export const dynamicParams = false;

export function generateStaticParams() {
  return LOOKS.map((look) => ({ look }));
}

export default async function LookPage({ params }: PageProps<"/looks/[look]">) {
  const { look } = await params;
  return <Home look={look as Look} />;
}
