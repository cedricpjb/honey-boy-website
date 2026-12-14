import { Preview } from "@/components/preview";
import { UnsubscribeForm } from "./unsubscribe-form";

export const metadata = {
  title: "Leave Honey Club",
  description: "Stop Honey Club emails and texts.",
  robots: { index: false, follow: false },
};

export default function Unsubscribe() {
  return (
    <Preview title="Leave Honey Club">
      <p>
        Stop Honey Club emails and texts. This won’t change any group requests.
      </p>
      <UnsubscribeForm />
    </Preview>
  );
}
