"use client";

/**
 * page.tsx — Landing Page for BCM Manager
 * Public-facing home page. Two-column layout on desktop,
 * single column on mobile. All animations via framer-motion.
 */

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Mail, Phone } from "lucide-react";
import { churchInfo } from "@/data/church-info";
import styles from "@/styles/home.module.css";

/** Direct Cloudinary URL for the church hero image */
const CHURCH_IMAGE_URL =
  "https://res.cloudinary.com/dkrjrfqpy/image/upload/v1742298368/pp_dtbqzd.jpg";

import { Transition } from "framer-motion";

/** Slides navbar down from y:-60 on page load */
const navbarAnim = {
  initial: { y: -60, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, ease: "easeOut" } as Transition,
};

/** Spins and scales the logo into view from rotate:-180 */
const logoSpinAnim = {
  initial: { rotate: -180, scale: 0, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  transition: { duration: 0.7, ease: "easeOut", delay: 0.2 } as Transition,
};

/** Slides admin login button in from the right */
const loginBtnAnim = {
  initial: { x: 50, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { duration: 0.6, delay: 0.3, ease: "easeOut" } as Transition,
};

/** Slides entire left hero column in from the left */
const heroLeftAnim = {
  initial: { x: -80, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { duration: 0.8, delay: 0.2, ease: "easeOut" } as Transition,
};

/** Fades headline up from below at delay 0.6s */
const headlineAnim = {
  initial: { y: 24, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 0.6, ease: "easeOut" } as Transition,
};

/** Fades subtitle up from below at delay 0.75s */
const subtitleAnim = {
  initial: { y: 24, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 0.75, ease: "easeOut" } as Transition,
};

/** Fades CTA buttons up from below at delay 0.9s */
const ctaAnim = {
  initial: { y: 24, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 0.9, ease: "easeOut" } as Transition,
};

/** Fades contact rows up from below at delay 1.1s */
const contactAnim = {
  initial: { y: 24, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 1.1, ease: "easeOut" } as Transition,
};

/** Slides right image column in from the right with scale */
const heroRightAnim = {
  initial: { x: 80, scale: 0.92, opacity: 0 },
  animate: { x: 0, scale: 1, opacity: 1 },
  transition: { duration: 0.8, delay: 0.3, ease: "easeOut" } as Transition,
};

/** Zooms church image from scale:1.15 to natural on load */
const imageZoomAnim = {
  initial: { scale: 1.15 },
  animate: { scale: 1 },
  transition: { duration: 1.2, delay: 0.5, ease: "easeOut" } as Transition,
};

/** Slides floating badge up into view at delay 1.4s */
const badgeAnim = {
  initial: { y: 28, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 1.4, ease: "easeOut" } as Transition,
};

/** Top-right card orb floats upward on infinite loop */
const orbTopAnim = {
  animate: { y: [0, -22, 0] },
  transition: {
    duration: 4,
    repeat: Infinity,
    ease: "easeInOut",
    repeatType: "loop",
  } as Transition,
};

/** Bottom-left card orb floats downward on infinite loop */
const orbBottomAnim = {
  animate: { y: [0, 22, 0] },
  transition: {
    duration: 5,
    repeat: Infinity,
    delay: 1,
    ease: "easeInOut",
    repeatType: "loop",
  } as Transition,
};

/** Footer slides up last at delay 1.6s */
const footerAnim = {
  initial: { y: 40, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.7, delay: 1.6, ease: "easeOut" } as Transition,
};



/**
 * ChurchLogoBlue — SVG church icon for white backgrounds
 * Stroke is primary blue #009AF4
 */
function ChurchLogoBlue() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="28"
      height="28"
      fill="none"
      stroke="#009AF4"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Church logo"
    >
      {/* Cross vertical bar */}
      <line x1="20" y1="2" x2="20" y2="10" />
      {/* Cross horizontal bar */}
      <line x1="16.5" y1="5" x2="23.5" y2="5" />
      {/* Roof left slope */}
      <line x1="7" y1="18" x2="20" y2="10" />
      {/* Roof right slope */}
      <line x1="33" y1="18" x2="20" y2="10" />
      {/* Building left wall */}
      <line x1="7" y1="18" x2="7" y2="38" />
      {/* Building right wall */}
      <line x1="33" y1="18" x2="33" y2="38" />
      {/* Building base */}
      <line x1="7" y1="38" x2="33" y2="38" />
      {/* Left arch window */}
      <path d="M12 28 Q12 24 15 24 Q18 24 18 28 L18 30 L12 30 Z" />
      {/* Right arch window */}
      <path d="M22 28 Q22 24 25 24 Q28 24 28 28 L28 30 L22 30 Z" />
      {/* Arched front door */}
      <path d="M16 38 L16 33 Q16 29 20 29 Q24 29 24 33 L24 38" />
    </svg>
  );
}

/**
 * ChurchLogoWhite — SVG church icon for dark/blue backgrounds
 * Stroke is white
 */
function ChurchLogoWhite() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="24"
      height="24"
      fill="none"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Church logo"
    >
      <line x1="20" y1="2" x2="20" y2="10" />
      <line x1="16.5" y1="5" x2="23.5" y2="5" />
      <line x1="7" y1="18" x2="20" y2="10" />
      <line x1="33" y1="18" x2="20" y2="10" />
      <line x1="7" y1="18" x2="7" y2="38" />
      <line x1="33" y1="18" x2="33" y2="38" />
      <line x1="7" y1="38" x2="33" y2="38" />
      <path d="M12 28 Q12 24 15 24 Q18 24 18 28 L18 30 L12 30 Z" />
      <path d="M22 28 Q22 24 25 24 Q28 24 28 28 L28 30 L22 30 Z" />
      <path d="M16 38 L16 33 Q16 29 20 29 Q24 29 24 33 L24 38" />
    </svg>
  );
}

export default function HomePage() {
  /** Router instance for programmatic navigation */
  const router = useRouter();

  return (
    /**
     * PAGE WRAPPER
     * Full viewport, gradient background,
     * overflow hidden to contain the absolute bg orbs
     */
    <div className={styles.pageWrapper}>

      {/**
       * BACKGROUND AMBIENT ORBS
       * Large blurred color circles behind all content.
       * Pointer-events none — never blocks clicks.
       * Creates the soft blue ambient glow on the page.
       */}
      <div className={styles.bgOrbs}>
        <div className={styles.orbTopRight} />
        <div className={styles.orbBottomLeft} />
        <div className={styles.orbMidCenter} />
      </div>

      {/**
       * CONTENT WRAPPER
       * Sits above bg orbs via z-index: 10
       * Flex column: navbar → hero section → footer
       */}
      <div className={styles.contentWrapper}>

        {/**
         * NAVBAR
         * Slides down from y:-60 on page load.
         * Left: logo box + church name/branch
         * Right: Admin Login button
         */}
        <motion.nav
          initial={navbarAnim.initial}
          animate={navbarAnim.animate}
          transition={navbarAnim.transition}
          className={styles.navbar}
        >
          <div className={styles.navInner}>

            <div className={styles.navLeft}>
              {/**
               * LOGO BOX
               * White rounded card — spins in from rotate:-180.
               * Uses ChurchLogoBlue SVG (blue stroke on white bg).
               */}
              <motion.div
                initial={logoSpinAnim.initial}
                animate={logoSpinAnim.animate}
                transition={logoSpinAnim.transition}
                className={styles.logoBox}
              >
                <ChurchLogoBlue />
              </motion.div>

              {/**
               * CHURCH NAME BLOCK
               * Hidden on mobile, shown from md breakpoint.
               */}
              <div className={styles.churchNameBlock}>
                <h2 className={styles.churchName}>{churchInfo.name}</h2>
                <p className={styles.churchBranch}>{churchInfo.branch}</p>
              </div>
            </div>

            {/**
             * ADMIN LOGIN BUTTON
             * Slides in from x:50 on load.
             * Routes to /auth/login on click.
             */}
            <motion.div
              initial={loginBtnAnim.initial}
              animate={loginBtnAnim.animate}
              transition={loginBtnAnim.transition}
            >
              <button
                onClick={() => router.push("/auth/login")}
                className={styles.adminLoginBtn}
                aria-label="Navigate to admin login"
              >
                Admin Login
                <ArrowRight className={styles.btnIconSm} aria-hidden="true" />
              </button>
            </motion.div>

          </div>
        </motion.nav>

        {/**
         * HERO SECTION
         * Fills remaining space between navbar and footer.
         * Two-column grid on desktop, single column on mobile.
         */}
        <section className={styles.heroSection}>
          <div className={styles.heroInner}>
            <div className={styles.heroGrid}>

              {/**
               * LEFT COLUMN
               * Slides in from x:-80 on page load.
               * Mobile church name → headline → subtitle
               * → CTA buttons → contact info
               */}
              <motion.div
                initial={heroLeftAnim.initial}
                animate={heroLeftAnim.animate}
                transition={heroLeftAnim.transition}
                className={styles.heroLeft}
              >

                {/**
                 * MOBILE CHURCH NAME
                 * Only visible on mobile since the navbar
                 * hides the name block on small screens.
                 */}
                <div className={styles.mobileChurchName}>
                  <h2 className={styles.mobileChurchTitle}>
                    {churchInfo.name}
                  </h2>
                  <p className={styles.mobileChurchBranch}>
                    {churchInfo.branch}
                  </p>
                </div>

                {/**
                 * HEADLINE
                 * "Welcome to" dark + "BCM Manager" blue on new line.
                 * Fades up from y:24 at delay 0.6s.
                 */}
                <motion.div
                  initial={headlineAnim.initial}
                  animate={headlineAnim.animate}
                  transition={headlineAnim.transition}
                >
                  <h1 className={styles.headline}>
                    Welcome to{" "}
                    <span className={styles.headlineAccent}>
                      BCM Manager
                    </span>
                  </h1>
                </motion.div>

                {/**
                 * SUBTITLE
                 * Muted descriptive paragraph.
                 * Fades up from y:24 at delay 0.75s.
                 */}
                <motion.p
                  initial={subtitleAnim.initial}
                  animate={subtitleAnim.animate}
                  transition={subtitleAnim.transition}
                  className={styles.subtitle}
                >
                  A comprehensive church administration system designed
                  for modern ministry management. Streamline your
                  operations, empower your leadership, and serve your
                  community better.
                </motion.p>

                {/**
                 * CTA BUTTONS
                 * "Get Started" — filled blue
                 * "Learn More" — ghost outline
                 * Both fade up at delay 0.9s.
                 */}
                <motion.div
                  initial={ctaAnim.initial}
                  animate={ctaAnim.animate}
                  transition={ctaAnim.transition}
                  className={styles.ctaRow}
                >
                  <button
                    onClick={() => router.push("/auth/login")}
                    className={styles.btnPrimary}
                  >
                    Get Started
                    <ArrowRight className={styles.btnIconMd} aria-hidden="true" />
                  </button>
                  <button className={styles.btnOutline}>
                    Learn More
                  </button>
                </motion.div>

                {/**
                 * CONTACT INFO
                 * Renders address, email, phone if they exist.
                 * Icon + muted text per row.
                 * Fades up at delay 1.1s.
                 */}
                <motion.div
                  initial={contactAnim.initial}
                  animate={contactAnim.animate}
                  transition={contactAnim.transition}
                  className={styles.contactBlock}
                >
                  {churchInfo.address && (
                    <div className={styles.contactRow}>
                      <MapPin className={styles.contactIcon} />
                      <span>{churchInfo.address}</span>
                    </div>
                  )}
                  {churchInfo.email && (
                    <div className={styles.contactRow}>
                      <Mail className={styles.contactIcon} />
                      <span>{churchInfo.email}</span>
                    </div>
                  )}
                  {churchInfo.phone && (
                    <div className={styles.contactRow}>
                      <Phone className={styles.contactIcon} />
                      <span>{churchInfo.phone}</span>
                    </div>
                  )}
                </motion.div>

              </motion.div>

              {/**
               * RIGHT COLUMN
               * Slides in from x:80 with scale:0.92 on load.
               * Image card → overlay → floating badge → glow orbs
               */}
              <motion.div
                initial={heroRightAnim.initial}
                animate={heroRightAnim.animate}
                transition={heroRightAnim.transition}
                className={styles.heroRight}
              >

                {/**
                 * IMAGE CARD
                 * Rounded card that clips the church photo.
                 * Holds overlay gradient and floating badge.
                 */}
                <div className={styles.imageCard}>

                  {/**
                   * CHURCH IMAGE
                   * Cloudinary URL. Zooms from scale:1.15
                   * to natural for cinematic entrance effect.
                   */}
                  <motion.img
                    initial={imageZoomAnim.initial}
                    animate={imageZoomAnim.animate}
                    transition={imageZoomAnim.transition}
                    src={CHURCH_IMAGE_URL}
                    alt={`${churchInfo.name} - ${churchInfo.branch}`}
                    className={styles.churchImage}
                  />

                  {/**
                   * IMAGE OVERLAY
                   * Dark gradient bottom to transparent top.
                   * Gives badge contrast + cinematic depth.
                   */}
                  <div className={styles.imageOverlay} />

                  {/**
                   * FLOATING BADGE
                   * Frosted glass card at bottom of image.
                   * Blue icon box + church name + branch.
                   * Slides up at delay 1.4s.
                   */}
                  <motion.div
                    initial={badgeAnim.initial}
                    animate={badgeAnim.animate}
                    transition={badgeAnim.transition}
                    className={styles.floatingBadge}
                  >
                    {/**
                     * BADGE ICON BOX
                     * Blue rounded square with white church SVG.
                     */}
                    <div className={styles.badgeIconBox}>
                      <ChurchLogoWhite />
                    </div>
                    <div className={styles.badgeText}>
                      <h3 className={styles.badgeName}>{churchInfo.name}</h3>
                      <p className={styles.badgeBranch}>{churchInfo.branch}</p>
                    </div>
                  </motion.div>

                </div>

                {/**
                 * FLOATING GLOW ORBS
                 * Two blurred orbs that float around the card
                 * giving it a premium animated "alive" feel.
                 */}

                {/* Top-right orb — floats upward every 4s */}
                <motion.div
                  animate={orbTopAnim.animate}
                  transition={orbTopAnim.transition}
                  className={styles.cardOrbTop}
                />

                {/* Bottom-left orb — floats downward every 5s */}
                <motion.div
                  animate={orbBottomAnim.animate}
                  transition={orbBottomAnim.transition}
                  className={styles.cardOrbBottom}
                />

              </motion.div>

            </div>
          </div>
        </section>

        {/**
         * FOOTER
         * Last element to appear — slides up at delay 1.6s.
         * Left: copyright | Right: Powered by BCM Manager
         */}
        <motion.footer
          initial={footerAnim.initial}
          animate={footerAnim.animate}
          transition={footerAnim.transition}
          className={styles.footer}
        >
          <div className={styles.footerInner}>
            <p>© 2026 {churchInfo.name}. All rights reserved.</p>
            <p className={styles.footerRight}>
              Powered by{" "}
              <span className={styles.footerBrand}>BCM Manager</span>
            </p>
          </div>
        </motion.footer>

      </div>
    </div>
  );
}