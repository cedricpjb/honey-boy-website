import { notFound } from "next/navigation";
import { isLive } from "@/lib/site-mode";
import { RequestViewer } from "./viewer";

export const metadata = {
  title: "Group requests",
  description: "Password-protected group request viewer for the private demo.",
  robots: { index: false, follow: false },
};

export default function Requests() {
  if (isLive) notFound();
  return (
    <main id="main" tabIndex={-1} data-hero className="preview wrap">
      <h1>Group requests</h1>
      <RequestViewer />
    </main>
  );
}
