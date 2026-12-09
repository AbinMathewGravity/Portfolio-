import { profile } from "@/content/profile";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { VisitingCard } from "./VisitingCard";
import { ContactForm } from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="contact.sh" title="Let's build something" />
      <p className="-mt-4 mb-8 max-w-xl text-mute">
        {profile.availability}. Pick whatever is easiest for you — every option below works.
      </p>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <VisitingCard />
        <ContactForm />
      </div>

      <footer className="mt-16 flex flex-col items-center gap-2 font-mono text-xs text-mute">
        <span>{profile.name} · {profile.location} · {new Date().getFullYear()}</span>
        <a href="#top" className="hover:text-orange">↑ back to top</a>
      </footer>
    </section>
  );
}
