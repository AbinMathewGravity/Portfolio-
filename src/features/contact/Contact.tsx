import { profile } from "@/content/profile";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { VisitingCard } from "./VisitingCard";
import { ContactForm } from "./ContactForm";
import { ParticleSphere } from "@/shared/ui/fx";
import { m } from "motion/react";
import { reveal } from "@/shared/lib/motion";

export default function Contact() {
  return (
    <section id="contact" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
      {/* 3D particle sphere — follows your mouse, scatters from the cursor */}
      <ParticleSphere className="pointer-events-none absolute right-0 top-0 h-56 w-56 opacity-60 md:pointer-events-auto md:right-4 md:-top-10 md:h-72 md:w-72 md:opacity-100" />
      <SectionLabel file="contact.sh" title="Let's build something" echo="HELLO" />
      <m.p {...reveal(2)} className="-mt-4 mb-8 max-w-xl text-mute">
        {profile.availability}. Pick whatever is easiest for you — every option below works.
      </m.p>

      <div className="relative z-10 grid items-start gap-8 lg:grid-cols-2">
        <VisitingCard />
        <ContactForm />
      </div>

      <m.footer {...reveal(0)} className="mt-16 flex flex-col items-center gap-2 font-mono text-xs text-mute">
        <span>{profile.name} · {profile.location} · {new Date().getFullYear()}</span>
        <a href="#top" className="hover:text-primary">↑ back to top</a>
      </m.footer>
    </section>
  );
}
