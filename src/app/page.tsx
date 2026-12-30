import Link from "next/link";

import SiteNavbar from "@/components/site-navbar";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  Sparkles,
  Palette,
  Code,
  Camera,
  BriefcaseBusiness,
  GraduationCap,
  Scissors,
  Home,
  Utensils,
  ShieldCheck,
  Coins,
  Handshake,
  Check,
  MoveUpRight,
  Zap,
  Globe2,
  BookOpen,
  Wrench,
} from "lucide-react";

const categories = [
  {
    icon: Palette,
    number: "01",
    name: "Design & Creativity",
    description: "Branding, graphics, illustration and creative direction.",
  },
  {
    icon: Code,
    number: "02",
    name: "Technology & Digital",
    description: "Development, IT support and digital solutions.",
  },
  {
    icon: Scissors,
    number: "03",
    name: "Beauty & Lifestyle",
    description: "Beauty, grooming, fashion and personal care.",
  },
  {
    icon: BriefcaseBusiness,
    number: "04",
    name: "Business & Professional",
    description: "Strategy, consulting, marketing and business support.",
  },
  {
    icon: GraduationCap,
    number: "05",
    name: "Education & Training",
    description: "Tutoring, coaching and practical knowledge.",
  },
  {
    icon: Home,
    number: "06",
    name: "Home & Local Services",
    description: "Repairs, cleaning and everyday assistance.",
  },
  {
    icon: Camera,
    number: "07",
    name: "Media & Entertainment",
    description: "Photography, video and event experiences.",
  },
  {
    icon: Utensils,
    number: "08",
    name: "Food & Catering",
    description: "Cooking, baking and memorable food experiences.",
  },
];

const exchangeMethods = [
  {
    number: "01",
    icon: ArrowLeftRight,
    title: "Direct skill swaps",
    description:
      "You bring what you do best. Someone brings what you need. Agree on the exchange and make it happen.",
    tag: "SKILL FOR SKILL",
  },
  {
    number: "02",
    icon: Coins,
    title: "Skill Credits",
    description:
      "Use platform credits for eligible services without needing a direct one-to-one swap.",
    tag: "FLEXIBLE EXCHANGE",
  },
  {
    number: "03",
    icon: Zap,
    title: "Cash services",
    description:
      "Find the right professional and book their service when paying directly works best.",
    tag: "BOOK A SERVICE",
  },
];

export default function HomePage() {
  return (
    <main className="ss-home">
      <SiteNavbar />

      <section className="ss-hero ss-hero-v2">
        <div className="ss-hero-v2-backdrop" aria-hidden="true">
          <span className="ss-hero-v2-shape ss-hero-v2-shape-a" />
          <span className="ss-hero-v2-shape ss-hero-v2-shape-b" />
          <span className="ss-hero-v2-grain" />
        </div>

        <div className="container ss-hero-v2-inner">
          <div className="ss-hero-v2-copy">
            <div className="ss-hero-v2-kicker">
              <span className="ss-hero-v2-kicker-mark">
                <ArrowLeftRight size={15} />
              </span>
              A MARKETPLACE BUILT AROUND YOU
            </div>

            <h1>
              Your skills
              <br />
              can take you
              <br />
              <span>further.</span>
            </h1>

            <p className="ss-hero-v2-description">
              Trade what you know for what you need. Find people to work with,
              exchange services or book the expertise that moves you forward.
            </p>

            <div className="ss-hero-v2-actions">
              <Link href="/signup" className="ss-button ss-button-green">
                Put your skills to work <ArrowUpRight size={18} />
              </Link>

              <Link href="/marketplace" className="ss-hero-v2-secondary">
                Explore the marketplace <ArrowRight size={17} />
              </Link>
            </div>

            <div className="ss-hero-v2-footnote">
              <div className="ss-hero-v2-avatar-stack" aria-hidden="true">
                <span>
                  <Palette size={14} />
                </span>
                <span>
                  <Scissors size={14} />
                </span>
                <span>
                  <BriefcaseBusiness size={14} />
                </span>
                <span>
                  <Wrench size={14} />
                </span>
              </div>

              <div>
                <strong>Every skill has value.</strong>
                <span>
                  For creators, professionals, local providers and businesses.
                </span>
              </div>
            </div>
          </div>

          <div
            className="ss-hero-v2-visual"
            aria-label="Examples of services available on SkillSwap"
          >
            <div className="ss-hero-v2-visual-heading">
              <span>THE SKILLS MARKETPLACE</span>
              <span className="ss-hero-v2-live">
                <i /> OPEN FOR OPPORTUNITY
              </span>
            </div>

            <div className="ss-hero-v2-card ss-hero-v2-card-design">
              <div className="ss-hero-v2-card-icon ss-v2-lilac">
                <Palette size={22} />
              </div>

              <div className="ss-hero-v2-card-text">
                <span>CREATIVE SERVICES</span>
                <strong>Brand & graphic design</strong>
                <small>Build a brand that stands out</small>
              </div>

              <span className="ss-hero-v2-card-arrow">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="ss-hero-v2-card ss-hero-v2-card-beauty">
              <div className="ss-hero-v2-card-icon ss-v2-peach">
                <Scissors size={22} />
              </div>

              <div className="ss-hero-v2-card-text">
                <span>BEAUTY & LIFESTYLE</span>
                <strong>Makeup & personal care</strong>
                <small>Share your talent. Find your people.</small>
              </div>

              <span className="ss-hero-v2-card-arrow">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="ss-hero-v2-card ss-hero-v2-card-learning">
              <div className="ss-hero-v2-card-icon ss-v2-blue">
                <BookOpen size={22} />
              </div>

              <div className="ss-hero-v2-card-text">
                <span>KNOWLEDGE & TRAINING</span>
                <strong>Learn a new skill</strong>
                <small>Exchange experience and expertise</small>
              </div>

              <span className="ss-hero-v2-card-arrow">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="ss-hero-v2-card ss-hero-v2-card-local">
              <div className="ss-hero-v2-card-icon ss-v2-green">
                <Wrench size={22} />
              </div>

              <div className="ss-hero-v2-card-text">
                <span>LOCAL SERVICES</span>
                <strong>Repairs & home support</strong>
                <small>Find skilled people around you</small>
              </div>

              <span className="ss-hero-v2-card-arrow">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="ss-hero-v2-center-mark">
              <span>
                <ArrowLeftRight size={27} />
              </span>
              <strong>Skills meet opportunity.</strong>
              <small>Swap · Credits · Cash</small>
            </div>

            <div className="ss-hero-v2-credit-note">
              <span className="ss-hero-v2-credit-icon">
                <Coins size={19} />
              </span>

              <div>
                <span>YOUR SKILLS. YOUR CURRENCY.</span>
                <strong>Skill Credits</strong>
              </div>

              <Sparkles size={17} />
            </div>

            <div className="ss-hero-v2-guard-note">
              <span>
                <ShieldCheck size={18} />
              </span>

              <div>
                <strong>SwapGuard</strong>
                <small>Clearer exchange agreements</small>
              </div>
            </div>
          </div>
        </div>

        <div className="ss-hero-v2-bottom">
          <div className="container ss-hero-v2-bottom-inner">
            <span>OFFER A SKILL</span>
            <i />
            <span>DISCOVER A SERVICE</span>
            <i />
            <span>MAKE AN EXCHANGE</span>
            <strong>YOUR SKILLS. YOUR CURRENCY.</strong>
          </div>
        </div>
      </section>

      <section className="ss-intro-strip">
        <div className="container ss-intro-inner">
          <div className="ss-intro-item">
            <span className="ss-intro-number">01</span>
            <div>
              <strong>Offer what you know</strong>
              <span>Your skills are your starting point.</span>
            </div>
          </div>

          <div className="ss-intro-item">
            <span className="ss-intro-number">02</span>
            <div>
              <strong>Find what you need</strong>
              <span>Discover services across categories.</span>
            </div>
          </div>

          <div className="ss-intro-item">
            <span className="ss-intro-number">03</span>
            <div>
              <strong>Choose how to exchange</strong>
              <span>Swap, use credits or pay directly.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ss-section ss-discover" id="explore">
        <div className="container">
          <div className="ss-section-heading ss-heading-split">
            <div>
              <span className="ss-section-kicker">
                EXPLORE THE POSSIBILITIES
              </span>

              <h2>
                There is more than
                <br />
                one way to <span>be valuable.</span>
              </h2>
            </div>

            <div className="ss-heading-aside">
              <p>
                From specialist expertise to everyday services, discover people
                with skills worth sharing.
              </p>

              <Link href="/marketplace" className="ss-text-link">
                Explore all services <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>

          <div className="ss-category-grid">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  href="/marketplace"
                  className="ss-category-card"
                  key={category.name}
                >
                  <div className="ss-category-top">
                    <span>{category.number} / 08</span>
                    <ArrowUpRight size={18} />
                  </div>

                  <div className="ss-category-icon">
                    <Icon size={25} strokeWidth={1.7} />
                  </div>

                  <h3>{category.name}</h3>
                  <p>{category.description}</p>

                  <div className="ss-category-bottom">
                    <span>DISCOVER CATEGORY</span>
                    <MoveUpRight size={15} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ss-section ss-methods" id="how-it-works">
        <div className="container">
          <div className="ss-section-heading ss-methods-heading">
            <span className="ss-section-kicker">VALUE, ON YOUR TERMS</span>

            <h2>
              Three ways to make
              <br />
              an exchange.
            </h2>

            <p>
              Not every service relationship needs to look the same. Choose the
              arrangement that works for both sides.
            </p>
          </div>

          <div className="ss-method-grid">
            {exchangeMethods.map((method) => {
              const Icon = method.icon;

              return (
                <div className="ss-method-card" key={method.number}>
                  <div className="ss-method-top">
                    <span>{method.number}</span>
                    <Icon size={23} />
                  </div>

                  <span className="ss-method-tag">{method.tag}</span>
                  <h3>{method.title}</h3>
                  <p>{method.description}</p>
                  <div className="ss-method-line" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ss-section ss-guard-section">
        <div className="container">
          <div className="ss-guard-panel">
            <div className="ss-guard-content">
              <span className="ss-section-kicker ss-guard-kicker">
                BUILT FOR CLEARER EXCHANGES
              </span>

              <h2>
                Good work deserves
                <br />
                <span>clear agreements.</span>
              </h2>

              <p>
                SkillSwap&apos;s SwapGuard experience helps participants define
                expectations, track deliverables, confirm completion and raise
                disputes when something goes wrong.
              </p>

              <Link href="/signup" className="ss-button ss-button-green">
                Discover SkillSwap <ArrowRight size={17} />
              </Link>
            </div>

            <div className="ss-guard-visual">
              <div className="ss-guard-window">
                <div className="ss-guard-window-top">
                  <span>EXCHANGE OVERVIEW</span>
                  <span className="ss-guard-status">
                    <span /> ACTIVE
                  </span>
                </div>

                <div className="ss-guard-title">
                  <div className="ss-guard-icon">
                    <Handshake size={23} />
                  </div>

                  <div>
                    <strong>Service agreement</strong>
                    <span>Both participants aligned</span>
                  </div>
                </div>

                <div className="ss-guard-progress">
                  <div className="ss-guard-progress-label">
                    <span>Exchange progress</span>
                    <strong>IN MOTION</strong>
                  </div>

                  <div className="ss-guard-progress-track">
                    <span />
                  </div>
                </div>

                <div className="ss-guard-check-row">
                  <span>
                    <Check size={14} />
                  </span>
                  Terms agreed
                  <strong>CONFIRMED</strong>
                </div>

                <div className="ss-guard-check-row">
                  <span>
                    <Check size={14} />
                  </span>
                  Deliverables tracked
                  <strong>IN PROGRESS</strong>
                </div>

                <div className="ss-guard-check-row ss-guard-last">
                  <span className="ss-guard-pending" />
                  Completion confirmation
                  <strong>PENDING</strong>
                </div>

                <div className="ss-guard-foot">
                  <ShieldCheck size={17} />
                  Clearer expectations. Better collaboration.
                </div>
              </div>

              <div className="ss-guard-orbit" />
            </div>
          </div>
        </div>
      </section>

      <section className="ss-section ss-final-cta" id="about">
        <div className="container">
          <div className="ss-cta-panel">
            <div className="ss-cta-decoration">
              <span />
              <span />
              <span />
            </div>

            <div className="ss-cta-content">
              <span className="ss-section-kicker">
                YOUR NEXT OPPORTUNITY STARTS HERE
              </span>

              <h2>
                Bring your skill.
                <br />
                <span>Unlock its value.</span>
              </h2>

              <p>
                Join a marketplace built around the value people create, the
                knowledge they share and the services they bring to the world.
              </p>

              <div className="ss-hero-actions">
                <Link href="/signup" className="ss-button ss-button-green">
                  Create your account <ArrowRight size={18} />
                </Link>

                <Link href="/marketplace" className="ss-cta-link">
                  Browse services <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>

            <div className="ss-cta-mark">
              <ArrowLeftRight size={94} strokeWidth={1} />
            </div>
          </div>
        </div>
      </section>

      <footer className="ss-footer">
        <div className="container">
          <div className="ss-footer-main">
            <div className="ss-footer-brand">
              <Link href="/" className="ss-brand">
                <span className="ss-brand-symbol">
                  <ArrowLeftRight size={21} />
                </span>
                SkillSwap<span className="ss-brand-period">.</span>
              </Link>

              <p>
                A better way to exchange value.
                <br />
                Your skills. Your currency.
              </p>
            </div>

            <div className="ss-footer-links">
              <div>
                <span>DISCOVER</span>
                <Link href="/marketplace">Marketplace</Link>
                <Link href="/requests">Service requests</Link>
              </div>

              <div>
                <span>GET STARTED</span>
                <Link href="/signup">Create account</Link>
                <Link href="/login">Log in</Link>
              </div>

              <div>
                <span>THE PLATFORM</span>
                <Link href="#how-it-works">How it works</Link>
                <Link href="#about">About SkillSwap</Link>
              </div>
            </div>
          </div>

          <div className="ss-footer-bottom">
            <span>© 2027 SkillSwap. All rights reserved.</span>
            <span>YOUR SKILLS. YOUR CURRENCY.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
