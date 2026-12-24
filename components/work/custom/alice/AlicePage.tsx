import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { Project } from "@/lib/projects";
import ImmersiveTheme from "@/components/ImmersiveTheme";
import ScrollTopOnMount from "@/components/work/ScrollTopOnMount";
import s from "./alice.module.css";

// the two faces Alice's own store uses; only this page needs them, so they load here
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cormorant",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Hackathon day as a line from 9 AM to 5 PM. `at` is hours after 9 AM.
const DAY = [
  { time: "9:43 AM", at: 0.72, note: "First commit, empty repository" },
  { time: "11:02 AM", at: 2.03, note: "The call page is up" },
  { time: "1:57 PM", at: 4.95, note: "A scripted shopper gets through a full call, all seven checks passed" },
];

const STEPS = [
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

const MODELS = [
  { model: "Gemini 4 Live", job: "The call: listens, watches, speaks, and moves the page" },
  { model: "Gemini 4 Hydrogen", job: "The stylist: plans the outfits and picks every product" },
  { model: "Gemini 4 Argon", job: "The critic: scores a look and names its weakest piece" },
  { model: "Gemini 4 Neon", job: "The inspector: sends a bad try-on back to be redone" },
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
    <div className={`${s.page} ${cormorant.variable} ${inter.variable}`}>
      <ScrollTopOnMount />
      {/* the store's own palette: ink on ivory, rust for the accent */}
      <ImmersiveTheme light accent="#b5532f" bg="#faf7f2" />

      <header className={`${s.col} ${s.hero}`}>
        <div>
          <h1 className={s.title}>Alice</h1>
          <p className={s.dek}>
            An AI stylist you video-call before an occasion. She builds the outfit from real stores, shows it on you, and
            fills the cart.
          </p>
        </div>
        <dl className={s.facts}>
          <div>
            <dt>Origin</dt>
            <dd>Google Gemini hackathon, New York</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>November 21, {project.year}</dd>
          </div>
          <div>
            <dt>Made</dt>
            <dd>From scratch, in one day</dd>
          </div>
        </dl>
      </header>

      <main>
        <section className={`${s.col} ${s.watch}`} aria-label="Demo video">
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
          <p className={s.caption}>
            I ask for a New Year’s Eve outfit on a $250 budget. She finds three, I pick one, and she shows it on me.
          </p>
        </section>

        <section className={`${s.col} ${s.split}`} aria-labelledby="al-call">
          <h2 id="al-call" className={s.h2}>
            How a call goes
          </h2>
          <ol className={s.steps}>
            {STEPS.map((st, i) => (
              <li key={st.title}>
                <span className={s.stepNo} aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.store} aria-labelledby="al-store">
          <div className={s.col}>
            <div className={s.storeHead}>
              <h2 id="al-store" className={s.h2}>
                Visit her store
              </h2>
              <a className={s.button} href={project.embed} target="_blank" rel="noreferrer" data-cursor>
                Open alicestyles.me
              </a>
            </div>
            {/* a linked picture, not an iframe: the site refuses to be framed (frame-ancestors 'none') */}
            <a className={s.site} href={project.embed} target="_blank" rel="noreferrer" data-cursor>
              <Image
                src="/img/alice-site.jpg"
                alt="Alice’s store: “Styled live, from real stores”, with a Talk to Alice button. Opens alicestyles.me."
                width={1211}
                height={636}
                sizes="(min-width: 1200px) 1152px, 100vw"
              />
            </a>
          </div>
        </section>

        <section className={`${s.col} ${s.scratch}`} aria-labelledby="al-scratch">
          <div className={s.split}>
            <h2 id="al-scratch" className={s.h2}>
              Built from scratch
            </h2>
            <div className={s.prose}>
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
          <ol className={s.day}>
            {DAY.map((d) => (
              <li key={d.time} style={{ "--at": d.at / 8 } as CSSProperties}>
                <strong>{d.time}</strong>
                {d.note}
              </li>
            ))}
          </ol>
        </section>

        <section className={`${s.col} ${s.pair}`}>
          <div>
            <h2 className={s.h2}>The models</h2>
            <dl className={s.models}>
              {MODELS.map((c) => (
                <div key={c.model}>
                  <dt>{c.model}</dt>
                  <dd>{c.job}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className={s.h2}>The results</h2>
            <p className={s.note}>
              We styled 22 occasions twice, once with Alice’s outfit pipeline and once with a single model call, and had
              Gemini 4 Argon judge both.
            </p>
            <table className={s.scores}>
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
            <p className={s.note}>Formal occasions are still her weak spot.</p>
          </div>
        </section>

        <footer className={s.credits}>
          <div className={s.col}>
            {project.attribution && <p className={s.credit}>{project.attribution}</p>}
            <p className={s.stack}>Built with {project.stack.join(", ")}.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
