import { Preview } from "@/components/preview";
import { isLive } from "@/lib/site-mode";

export const metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <Preview title="Privacy">
      {!isLive && (
        <p>
          <strong>This is a demo.</strong> Use sample details only. The forms
          save what you enter in Supabase. No emails or texts go out, and
          requests don’t reach the shop.
        </p>
      )}
      <section>
        <h2 className="mb-2 text-2xl">Group requests</h2>
        <p>
          We save your name, contact details, group size, pickup plans and any
          organization or notes you add. These details help us review the
          request. Please leave out payment and other sensitive information.
        </p>
      </section>
      <section>
        <h2 className="mb-2 text-2xl">Honey Club</h2>
        <p>
          We save your email for updates. If you choose texts, we also save your
          number, the wording you agreed to and when you agreed. Use the
          unsubscribe link in an email to stop both. We keep a record of your
          choice so a repeat signup won’t put you back on the list.
        </p>
      </section>
      <section>
        <h2 className="mb-2 text-2xl">Access and questions</h2>
        <p>
          Access is limited to people managing the site. To limit repeated
          submissions, we use a temporary code based on your internet address.
          Call the number below to ask about your information or request a
          correction or removal.
        </p>
      </section>
      {/* TODO(Cedric): Review legal wording, retention periods and contact details with the owners before launch. */}
    </Preview>
  );
}
