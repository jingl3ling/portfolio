import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Jost, Six_Caps } from "next/font/google";
import type { Project } from "@/lib/projects";
import ImmersiveTheme from "@/components/ImmersiveTheme";
import ScrollTopOnMount from "@/components/work/ScrollTopOnMount";
import s from "./alice.module.css";

// only this page uses these faces, so they load here instead of in the root layout
const sixCaps = Six_Caps({ subsets: ["latin"], weight: "400", variable: "--font-six-caps", display: "swap" });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });

// Hackathon day on a tape measure. `at` is hours after 9 AM, on an eight-hour tape.
const TAPE_HOURS = ["9", "10", "11", "12", "1", "2", "3", "4", "5"];
const DAY = [
  { time: "9:43 AM", at: 0.72, note: "First commit, empty repository" },
  { time: "11:02 AM", at: 2.03, note: "The call page is up" },
  { time: "1:57 PM", at: 4.95, note: "A scripted shopper gets through a full call, all seven checks passed" },
];

const LOOKS = [
  {
    title: "Say where you’re going",
    body: "Press Talk and tell Alice the occasion and the budget. She hears you, and she can see what you’re wearing.",
  },
  {
    title: "See three looks",
    body: "Each one is a full outfit of real products from real stores, with prices that add up under your budget.",
  },
  {
    title: "Change your mind",
    body: "“Same shoes in brown.” “A cheaper jacket.” She swaps that piece and leaves the rest alone.",
  },
  {
    title: "Say “show me”",
    body: "Your pick appears on a photo of you, then on location, then in a short video.",
  },
  {
    title: "Bag it",
    body: "Give her your sizes. She fills one cart per store, tells you what’s sold out, and you check out with the store.",
  },
];

const COMPOSITION = [
  { model: "Gemini 4 Live", job: "The call: listens, watches, speaks, and moves the page" },
  { model: "Gemini 4 Hydrogen", job: "The stylist: plans the outfits and picks every product" },
  { model: "Gemini 4 Argon", job: "The critic: scores a look and names its weakest piece" },
  { model: "Gemini 4 Neon", job: "The fitter: sends a bad try-on back to be redone" },
  { model: "Nano Banana 2.1", job: "The try-on image and the on-location still" },
  { model: "Gemini Omni Flash", job: "The short video of the look you picked" },
];

const SCORES = [
  { label: "Average score out of 10", alice: "6.1", base: "5.1" },
  { label: "Occasions with a presentable set", alice: "13", base: "3" },
  { label: "Outfits over budget", alice: "0", base: "21" },
];

export default function AlicePage({ project }: { project: Project }) {
  return (
    <div className={`${s.page} ${sixCaps.variable} ${jost.variable}`}>
      <ScrollTopOnMount />
      <ImmersiveTheme accent="#f6c3cf" bg="#3d0814" />

      <header className={`${s.col} ${s.hero}`}>
        {/* one letter per span, so the name stretches across the whole page */}
        <h1 className={s.title} aria-label="Alice">
          {[..."Alice"].map((c) => (
            <span key={c} aria-hidden>
              {c}
            </span>
          ))}
        </h1>
        <div className={s.heroFoot}>
          <p className={s.dek}>
            An AI stylist you video-call before an occasion. She builds the outfit from real stores, shows it on you, and
            fills the cart.
          </p>
          {/* a swing tag: hangs from its string and settles once on load */}
          <div className={s.tag}>
            <p className={s.tagTitle}>Made in one day</p>
            <p>
              Google Gemini hackathon
              <br />
              New York, November 21, {project.year}
            </p>
          </div>
        </div>
      </header>

      <main>
        <section className={s.watch} aria-labelledby="al-watch">
          <div className={s.col}>
            <h2 id="al-watch" className={s.h2}>
              On a call with Alice
            </h2>
            <p className={s.watchNote}>
              I ask for a New Year’s Eve outfit on a $250 budget. She finds three, I pick one, and she shows it on me.
            </p>
            <video
              className={s.video}
              src={project.video}
              poster={project.image}
              width={1920}
              height={928}
              controls
              playsInline
              preload="metadata"
              aria-label="Screen recording of Alice, the AI stylist"
            />
          </div>
        </section>

        <section className={`${s.col} ${s.visit}`} aria-labelledby="al-visit">
          <h2 id="al-visit" className={s.h2}>
            Step into the boutique
          </h2>
          {/* a linked picture, not an iframe: the site refuses to be framed (frame-ancestors 'none') */}
          <a className={s.site} href={project.embed} target="_blank" rel="noreferrer" data-cursor>
            <Image
              src="/img/alice-site.jpg"
              alt="Alice’s shop page: “Styled live, from real stores”, a Talk to Alice button, and a menu of occasions to shop by."
              width={1211}
              height={636}
              sizes="(min-width: 1200px) 1152px, 100vw"
            />
            <span className={s.siteCta}>Visit alicestyles.me ↗</span>
          </a>
        </section>

        <section className={`${s.col} ${s.looks}`} aria-labelledby="al-looks">
          <h2 id="al-looks" className={s.h2}>
            How a call goes
          </h2>
          <ol>
            {LOOKS.map((l, i) => (
              <li key={l.title}>
                <span className={s.lookNo} aria-hidden>
                  {i + 1}
                </span>
                <h3>{l.title}</h3>
                <p>{l.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.scratch} aria-labelledby="al-scratch">
          <div className={s.col}>
            <h2 id="al-scratch" className={s.h2}>
              Cut from new cloth
            </h2>
            <div className={s.scratchText}>
              <p>
                Alice started at a Google Gemini hackathon, the Gemini 4 NYC Hackathon. She shares a concept with{" "}
                <Link href="/work/sasha" data-cursor>
                  Sasha
                </Link>
                , the video stylist I’d worked on two weeks earlier.
              </p>
              <p>
                She is a separate project. We opened an empty repository that morning and built everything from scratch
                that day.
              </p>
            </div>
          </div>
          <div className={s.tape}>
            <div className={`${s.col} ${s.tapeIn}`}>
              <div className={s.hours} aria-hidden>
                {TAPE_HOURS.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
              <ol className={s.marks}>
                {DAY.map((d) => (
                  <li key={d.time} style={{ "--at": d.at / 8 } as CSSProperties}>
                    <strong>{d.time}</strong>
                    {d.note}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className={`${s.col} ${s.inside}`}>
          {/* the sewn-in care label, with models where the fabrics would be */}
          <div className={s.label}>
            <h2 className={s.labelTitle}>Made of</h2>
            <dl>
              {COMPOSITION.map((c) => (
                <div key={c.model}>
                  <dt>{c.model}</dt>
                  <dd>{c.job}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={s.scores}>
            <h2 className={s.h2}>Does she have taste?</h2>
            <p>
              We styled 22 occasions twice, once with Alice’s outfit pipeline and once with a single model call, and had
              Gemini 4 Argon judge both.
            </p>
            <table>
              <thead>
                <tr>
                  <td />
                  <th scope="col">Alice</th>
                  <th scope="col">One call</th>
                </tr>
              </thead>
              <tbody>
                {SCORES.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td>{r.alice}</td>
                    <td>{r.base}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.fine}>Formal occasions are still her weak spot.</p>
          </div>
        </section>

        <footer className={s.credits}>
          <div className={s.col}>
            {project.attribution && <p>{project.attribution}</p>}
            <p className={s.stack}>
              <span>Built with</span> {project.stack.join(", ")}
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
