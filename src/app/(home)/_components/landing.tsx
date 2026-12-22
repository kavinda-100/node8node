import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  CirclePlay,
  GitBranch,
  KeyRound,
  MousePointer2,
  Radio,
  Webhook,
} from "lucide-react";
import { HeaderActions, PrimaryLink } from "./landing-actions";
import { SocialSignInSuccess } from "@/app/(auth)/_components/social-sign-in-success";
import "./landing.css";
import { cn } from "@/lib/utils";

type Shot = "workflow-editor" | "credentials" | "execution-result";

const integrations = [
  ["Google Forms", "/googleform.svg"],
  ["Stripe", "/stripe.svg"],
  ["Gemini", "/gemini.svg"],
  ["OpenAI", "/openai.svg"],
  ["Anthropic", "/anthropic.svg"],
  ["Slack", "/slack.svg"],
  ["Discord", "/discord.svg"],
  ["Telegram", "/telegram.svg"],
];

function Brand() {
  return (
    <Link className="landing-brand" href="/" aria-label="Node8Node home">
      <Image src="/logo.svg" alt="" width={31} height={14} />
      <span>node8node</span>
    </Link>
  );
}

function Header() {
  return (
    <header className="landing-header wrap">
      <Brand />
      <nav className="header-nav" aria-label="Main navigation">
        <a href="#product">Product</a>
        <a href="#integrations">Integrations</a>
        <a href="#how-it-works">How it works</a>
      </nav>
      <HeaderActions />
    </header>
  );
}

function Screenshot({
  name,
  alt,
  className = "",
}: {
  name: Shot;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`shot ${className}`}>
      <div className="shot-bar">
        <div className="window-dots">
          <i />
          <i />
          <i />
        </div>
        <span>
          node8node /{" "}
          {name === "workflow-editor"
            ? "workflow editor"
            : name === "credentials"
              ? "credentials"
              : "execution details"}
        </span>
        <span className="shot-bar-end">●</span>
      </div>
      <Image
        className="shot-light"
        src={`/ui/${name}-light-mode.png`}
        alt={alt}
        width={1864}
        height={955}
        sizes="(max-width: 768px) 100vw, 1100px"
      />
      <Image
        className="shot-dark"
        src={`/ui/${name}-dark-mode.png`}
        alt={alt}
        width={1864}
        height={955}
        sizes="(max-width: 768px) 100vw, 1100px"
      />
    </div>
  );
}

function Integrations() {
  return (
    <section className="integrations wrap" id="integrations">
      <div>
        <span className="eyebrow">
          <span className="orange-dot" /> YOUR TOOLS, CONNECTED
        </span>
        <h2>Make the tools you use work together.</h2>
        <p>
          Connect a trigger, add an action, and let your workflow take it from
          there.
        </p>
      </div>
      <div className="integration-grid">
        {integrations.map(([name, src]) => (
          <div className="integration" key={name}>
            <Image
              src={src}
              alt=""
              width={25}
              height={25}
              className={name === "OpenAI" ? "dark:invert" : ""}
            />
            <span>{name}</span>
          </div>
        ))}
        <div className="integration">
          <Webhook size={24} />
          <span>HTTP request</span>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="landing-footer wrap">
      <Brand />
      <p>Make the work flow.</p>
      <div>
        <Link href="/sign-in">Sign in</Link>
        <Link href="/sign-up">
          Get started <ArrowUpRight size={14} />
        </Link>
      </div>
      <span>Built for the work between your tools.</span>
    </footer>
  );
}

function Closing() {
  return (
    <section className="closing wrap">
      <div>
        <span className="eyebrow">
          <span className="orange-dot" /> READY WHEN YOU ARE
        </span>
        <h2>
          Put your next idea
          <br />
          in motion.
        </h2>
        <p>Start with one trigger. See where it takes you.</p>
        <PrimaryLink>Get started</PrimaryLink>
      </div>
      <div className="closing-art" aria-hidden="true">
        <span />
        <span />
        <span />
        <ArrowRight />
      </div>
    </section>
  );
}

function FlowDiagram() {
  return (
    <div
      className="flow-diagram"
      aria-label="Example workflow from Google Forms to Gemini to Slack"
    >
      <div className="diagram-top">
        <span>
          <span className="status-pulse" /> WORKFLOW EXAMPLE
        </span>
        <span>● &nbsp; READY TO RUN</span>
      </div>
      <div className="diagram-path">
        <div className="flow-node">
          <Image src="/googleform.svg" alt="" width={30} height={30} />
          <strong>Google Forms</strong>
          <small>Trigger</small>
        </div>
        <div className="flow-line">
          <span />
        </div>
        <div className="flow-node">
          <Image src="/gemini.svg" alt="" width={30} height={30} />
          <strong>Gemini</strong>
          <small>Generate text</small>
        </div>
        <div className="flow-line">
          <span />
        </div>
        <div className="flow-node">
          <Image src="/slack.svg" alt="" width={30} height={30} />
          <strong>Slack</strong>
          <small>Send message</small>
        </div>
      </div>
      <div className="diagram-bottom">
        <span>
          <CirclePlay size={15} /> Every good flow starts somewhere.
        </span>
        <span>3 NODES / 1 WORKFLOW</span>
      </div>
    </div>
  );
}

function Connected() {
  return (
    <>
      <section className="connected-hero wrap" id="product">
        <div className="connected-copy">
          <span className="eyebrow">
            <span className="orange-dot" /> CONNECT THE DOTS
          </span>
          <h1>
            Your tools have
            <br />
            more to <span>say.</span>
          </h1>
          <p>
            Bring your apps, AI, and ideas together in workflows that do the
            work between your tools.
          </p>
          <div className="hero-actions">
            <PrimaryLink />
            <a href="#integrations" className="text-link">
              Explore integrations <ArrowDown size={15} />
            </a>
          </div>
        </div>
        <FlowDiagram />
        <div className="connected-bottom">
          <span>BUILT FOR THE IN-BETWEEN</span>
          <p>
            Less switching tabs.
            <br />
            More making things happen.
          </p>
          <ArrowDown size={20} />
        </div>
      </section>
      <Integrations />
      <section className="connected-story wrap" id="how-it-works">
        <div className="connected-story-heading">
          <span className="eyebrow">THE WHOLE WORKFLOW</span>
          <h2>
            From a spark
            <br />
            to <span>done.</span>
          </h2>
          <p>
            Everything you need to turn an event into an outcome, with room to
            see what happened along the way.
          </p>
        </div>
        <div className="story-cards">
          <article>
            <MousePointer2 />
            <span>01 / TRIGGER</span>
            <h3>Start the flow</h3>
            <p>
              Kick things off manually, or respond to a Google Form or Stripe
              event.
            </p>
          </article>
          <article>
            <GitBranch />
            <span>02 / CONNECT</span>
            <h3>Bring it together</h3>
            <p>
              Make requests, generate text with AI, and send messages to your
              team.
            </p>
          </article>
          <article>
            <Braces />
            <span>03 / INSPECT</span>
            <h3>See what happened</h3>
            <p>Follow execution status and inspect results from each run.</p>
          </article>
        </div>
        <Screenshot
          name="workflow-editor"
          alt="Connected nodes in the workflow editor"
        />
      </section>
      <section className="connected-details wrap">
        <article>
          <KeyRound />
          <span className="eyebrow">CONNECTIONS</span>
          <h3>
            Your credentials,
            <br />
            ready when needed.
          </h3>
          <p>
            Manage service credentials in one place and use them when building
            your workflows.
          </p>
          <Screenshot name="credentials" alt="Credential manager" />
        </article>
        <article>
          <Radio />
          <span className="eyebrow">EXECUTIONS</span>
          <h3>
            Know how
            <br />
            every run went.
          </h3>
          <p>See workflow status and inspect execution output and errors.</p>
          <Screenshot name="execution-result" alt="Execution details" />
        </article>
      </section>
      <Closing />
    </>
  );
}

export function Landing() {
  return (
    <div className="landing landing-3">
      <SocialSignInSuccess />
      <Header />
      <main>
        <Connected />
      </main>
      <Footer />
      <div className="landing-end">
        <span>
          <Check size={13} /> NODE8NODE
        </span>
        <span>BUILD SOMETHING THAT FLOWS.</span>
      </div>
    </div>
  );
}
