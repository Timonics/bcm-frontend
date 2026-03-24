"use client";

/**
 * welcome/page.tsx — Post-Login Welcome Screen
 *
 * Shown immediately after successful login.
 * Deep blue gradient background with animated orbs,
 * floating particles, and a bottom SVG wave.
 * Content reveals in sequence using timed state.
 * Fully responsive — 2 col mobile, 4 col desktop.
 */

import { useState, useEffect, useRef } from "react";
import { motion, Transition, animate } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Sparkles,
  ArrowRight,
  Users,
  Music,
  GraduationCap,
  Crown,
} from "lucide-react";
import { churchInfo } from "@/data/church-info";
import styles from "@/styles/welcome.module.css";

/**
 * PARTICLE CONFIG
 * 20 randomly positioned white dots.
 * Each has its own random position, duration and delay
 * so they all float independently.
 */
const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  /** Random horizontal position across full width */
  left: `${Math.random() * 100}%`,
  /** Random vertical position across full height */
  top: `${Math.random() * 100}%`,
  /** Random float duration between 3s and 5s */
  duration: 3 + Math.random() * 2,
  /** Random delay up to 5s so they don't all move together */
  delay: Math.random() * 5,
}));

/**
 * FEATURE CARDS CONFIG
 * Four admin feature shortcuts shown on the welcome screen.
 * Each has an icon, label, gradient color, and target route.
 */
const FEATURES = [
  {
    icon: Users,
    label: "Member Management",
    /** Blue gradient */
    gradient: "linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)",
    route: "/dashboard/members",
    delay: 0,
  },
  {
    icon: Music,
    label: "Band & Units",
    /** Purple gradient */
    gradient: "linear-gradient(135deg, #c084fc 0%, #9333ea 100%)",
    route: "/dashboard/bands",
    delay: 0.08,
  },
  {
    icon: GraduationCap,
    label: "Class System",
    /** Green gradient */
    gradient: "linear-gradient(135deg, #4ade80 0%, #16a34a 100%)",
    route: "/dashboard/classes",
    delay: 0.16,
  },
  {
    icon: Crown,
    label: "Leadership",
    /** Orange gradient */
    gradient: "linear-gradient(135deg, #fb923c 0%, #ea580c 100%)",
    route: "/dashboard/leadership",
    delay: 0.24,
  },
];

/** Logo spins in from rotate:-180 scale:0 — spring feel */
const logoAnim = {
  initial: { scale: 0, rotate: -180 },
  animate: { scale: 1, rotate: 0 },
  transition: {
    duration: 1,
    ease: [0.34, 1.56, 0.64, 1],
  } as Transition,
};

/** Logo pulse overlay — fades in and out on loop */
const logoPulseAnim = {
  animate: {
    scale: [1, 1.4, 1],
    opacity: [0.4, 0, 0.4],
  },
  transition: {
    duration: 2.5,
    repeat: Infinity,
    ease: "easeInOut",
  } as Transition,
};

/** Success check circle springs in at delay 0.5s */
const checkAnim = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: {
    duration: 0.5,
    delay: 0.5,
    ease: [0.34, 1.56, 0.64, 1],
  } as Transition,
};

/** "Welcome Back!" headline fades up */
const headlineAnim = {
  initial: { y: 40, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.6, delay: 0.2, ease: "easeOut" } as Transition,
};

/** Admin name row fades up slightly after headline */
const nameAnim = {
  initial: { y: 30, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.6, delay: 0.35, ease: "easeOut" } as Transition,
};

/** Subtitle fades up after name */
const subtitleAnim = {
  initial: { y: 30, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.6, delay: 0.5, ease: "easeOut" } as Transition,
};

/** Info card scales and fades in */
const infoCardAnim = {
  initial: { y: 30, opacity: 0, scale: 0.95 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: { duration: 0.6, delay: 0.65, ease: "easeOut" } as Transition,
};

/** Enter dashboard button scales in last */
const btnAnim = {
  initial: { y: 40, opacity: 0, scale: 0.9 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: { duration: 0.6, delay: 0.2, ease: "easeOut" } as Transition,
};

/** Animated arrow bounces right on infinite loop */
const arrowAnim = {
  animate: { x: [0, 6, 0] },
  transition: {
    duration: 1.4,
    repeat: Infinity,
    ease: "easeInOut",
    repeatType: "loop",
  } as Transition,
};

/** Top-left background orb rotates slowly */
const orbLeftAnim = {
  animate: {
    scale: [1, 1.2, 1],
    opacity: [0.1, 0.2, 0.1],
    rotate: [0, 180, 360],
  },
  transition: {
    duration: 20,
    repeat: Infinity,
    ease: "linear",
    repeatType: "loop",
  } as Transition,
};

/** Bottom-right background orb counter-rotates */
const orbRightAnim = {
  animate: {
    scale: [1, 1.3, 1],
    opacity: [0.1, 0.15, 0.1],
    rotate: [360, 180, 0],
  },
  transition: {
    duration: 25,
    repeat: Infinity,
    ease: "linear",
    repeatType: "loop",
  } as Transition,
};

/**
 * AnimatedWave
 * SVG wave at the bottom of the page.
 * The path `d` attribute animates between two
 * wave shapes creating a flowing water effect.
 */
function AnimatedWave() {
  return (
    <svg
      viewBox="0 0 1440 180"
      className={styles.bottomWave}
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <motion.path
        /**
         * Animates between two wave path shapes.
         * Creates the flowing water-like bottom effect.
         */
        animate={{
          d: [
            "M0,80 C240,140 480,20 720,80 C960,140 1200,20 1440,80 L1440,180 L0,180 Z",
            "M0,100 C240,40 480,160 720,100 C960,40 1200,160 1440,100 L1440,180 L0,180 Z",
            "M0,80 C240,140 480,20 720,80 C960,140 1200,20 1440,80 L1440,180 L0,180 Z",
          ],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
          repeatType: "loop",
        }}
        fill="rgba(255,255,255,0.08)"
      />
      <motion.path
        /**
         * Second wave layer offset slightly.
         * Layering two waves creates depth in the animation.
         */
        animate={{
          d: [
            "M0,120 C360,60 720,160 1080,100 C1260,70 1380,130 1440,120 L1440,180 L0,180 Z",
            "M0,100 C360,160 720,60 1080,120 C1260,150 1380,80 1440,100 L1440,180 L0,180 Z",
            "M0,120 C360,60 720,160 1080,100 C1260,70 1380,130 1440,120 L1440,180 L0,180 Z",
          ],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
          repeatType: "loop",
        }}
        fill="rgba(255,255,255,0.05)"
      />
    </svg>
  );
}

/**
 * ChurchLogoBlue
 * Church SVG with primary blue stroke.
 * Used inside the white logo box on this page.
 */
function ChurchLogoBlue() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="52"
      height="52"
      fill="none"
      stroke="#009AF4"
      strokeWidth="1.6"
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

export default function WelcomePage() {
  /** Router for navigation to dashboard */
  const router = useRouter();

  /**
   * showContent — controls visibility of the main
   * welcome text, subtitle, and info card.
   * Set to true after 500ms so logo animates first.
   */
  const [showContent, setShowContent] = useState(false);

  /**
   * showFeatures — controls visibility of the feature
   * cards grid and the Enter Dashboard button.
   * Set to true after 1400ms — last things to appear.
   */
  const [showFeatures, setShowFeatures] = useState(false);

  /**
   * adminName — read from localStorage.
   * Stored during login by useAuth hook.
   * Falls back to "Admin" if not found.
   */
  const adminName =
    typeof window !== "undefined"
      ? localStorage.getItem("adminName") || "Admin"
      : "Admin";

  useEffect(() => {
    /**
     * Stagger the content reveal sequence:
     * 500ms  → show welcome text + info card
     * 1400ms → show feature cards + dashboard button
     */
    const t1 = setTimeout(() => setShowContent(true), 500);
    const t2 = setTimeout(() => setShowFeatures(true), 1400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className={styles.pageWrapper}>

      {/**
       * BACKGROUND ANIMATED ORBS
       * Two large blurred orbs that rotate slowly.
       * Creates the dynamic glowing background effect.
       */}
      <div className={styles.bgOrbs}>
        <motion.div
          animate={orbLeftAnim.animate}
          transition={orbLeftAnim.transition}
          className={styles.orbTopLeft}
        />
        <motion.div
          animate={orbRightAnim.animate}
          transition={orbRightAnim.transition}
          className={styles.orbBottomRight}
        />

        {/**
         * FLOATING PARTICLES
         * 20 white dots floating up and fading.
         * Each particle has random position and timing.
         */}
        {PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            className={styles.particle}
            style={{ left: p.left, top: p.top }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
              repeatType: "loop",
            }}
          />
        ))}
      </div>

      {/** ANIMATED BOTTOM WAVE */}
      <AnimatedWave />

      {/**
       * CONTENT WRAPPER
       * Centers all content above the background layers.
       */}
      <div className={styles.contentWrapper}>
        <div className={styles.inner}>

          {/**
           * CHURCH LOGO BOX
           * White rounded square — always visible first.
           * Spins in with spring animation on load.
           * Blue church SVG inside on white background.
           */}
          <motion.div
            initial={logoAnim.initial}
            animate={logoAnim.animate}
            transition={logoAnim.transition}
            className={styles.logoBox}
          >
            <ChurchLogoBlue />
            {/**
             * PULSE OVERLAY
             * White radial glow that pulses outward
             * giving the logo a "glowing" live feel.
             */}
            <motion.div
              animate={logoPulseAnim.animate}
              transition={logoPulseAnim.transition}
              className={styles.logoPulse}
            />
          </motion.div>

          {/**
           * SUCCESS CHECK CIRCLE
           * Green circle with white checkmark.
           * Springs in at delay 0.5s after logo lands.
           */}
          <motion.div
            initial={checkAnim.initial}
            animate={checkAnim.animate}
            transition={checkAnim.transition}
            className={styles.checkCircle}
          >
            <CheckCircle
              width={32}
              height={32}
              color="white"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </motion.div>

          {/**
           * WELCOME TEXT CONTENT
           * Only renders after showContent = true (500ms).
           * Headline → admin name → subtitle → info card.
           */}
          {showContent && (
            <>
              {/**
               * "Welcome Back!" HEADLINE
               * Large bold white text. Fades up from y:40.
               */}
              <motion.h1
                initial={headlineAnim.initial}
                animate={headlineAnim.animate}
                transition={headlineAnim.transition}
                className={styles.welcomeHeadline}
              >
                Welcome Back!
              </motion.h1>

              {/**
               * ADMIN NAME ROW
               * Sparkle icon + admin name + sparkle icon.
               * Name read from localStorage via adminName const.
               */}
              <motion.div
                initial={nameAnim.initial}
                animate={nameAnim.animate}
                transition={nameAnim.transition}
                className={styles.adminName}
              >
                <Sparkles className={styles.sparkleIcon} aria-hidden="true" />
                <span>{adminName}</span>
                <Sparkles className={styles.sparkleIcon} aria-hidden="true" />
              </motion.div>

              {/**
               * SUBTITLE
               * Confirms which church the admin logged into.
               */}
              <motion.p
                initial={subtitleAnim.initial}
                animate={subtitleAnim.animate}
                transition={subtitleAnim.transition}
                className={styles.welcomeSubtitle}
              >
                You've successfully logged in to{" "}
                <strong style={{ color: "#ffffff" }}>
                  {churchInfo.name}
                </strong>{" "}
                — {churchInfo.branch}
              </motion.p>

              {/**
               * CHURCH INFO CARD
               * Frosted glass card showing the church
               * the admin is currently managing.
               */}
              <motion.div
                initial={infoCardAnim.initial}
                animate={infoCardAnim.animate}
                transition={infoCardAnim.transition}
                className={styles.infoCard}
              >
                <p className={styles.infoCardLabel}>You&apos;re managing</p>
                <p className={styles.infoCardName}>{churchInfo.name}</p>
                <p className={styles.infoCardBranch}>{churchInfo.branch}</p>
              </motion.div>
            </>
          )}

          {/**
           * FEATURES GRID + DASHBOARD BUTTON
           * Only renders after showFeatures = true (1400ms).
           * Last content to appear — gives a staggered feel.
           */}
          {showFeatures && (
            <>
              {/**
               * FEATURES GRID
               * 4 cards: Member Management, Band & Units,
               * Class System, Leadership.
               * 2 columns on mobile, 4 on desktop.
               * Each card springs in with its own delay.
               */}
              <div className={styles.featuresGrid}>
                {FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <motion.button
                      key={feature.label}
                      initial={{ y: 40, opacity: 0, scale: 0.85 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: feature.delay,
                        ease: [0.34, 1.56, 0.64, 1],
                      }}
                      whileHover={{ scale: 1.05, y: -4 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => router.push(feature.route)}
                      className={styles.featureCard}
                      aria-label={`Go to ${feature.label}`}
                    >
                      {/**
                       * FEATURE ICON BOX
                       * Colored gradient square with white icon.
                       */}
                      <div
                        className={styles.featureIconBox}
                        style={{ background: feature.gradient }}
                      >
                        <Icon
                          width={24}
                          height={24}
                          color="white"
                          aria-hidden="true"
                        />
                      </div>
                      <p className={styles.featureLabel}>{feature.label}</p>
                    </motion.button>
                  );
                })}
              </div>

              {/**
               * ENTER DASHBOARD BUTTON
               * Large white button with blue text.
               * Arrow icon bounces right on infinite loop.
               * Springs in after the feature cards.
               */}
              <motion.div
                initial={btnAnim.initial}
                animate={btnAnim.animate}
                transition={{
                  ...btnAnim.transition,
                  delay: 0.4,
                }}
                style={{ width: "100%", display: "flex",
                  flexDirection: "column", alignItems: "center",
                  gap: 16 }}
              >
                <button
                  onClick={() => router.push("/dashboard")}
                  className={styles.dashboardBtn}
                  aria-label="Enter the admin dashboard"
                >
                  Enter Dashboard
                  {/**
                   * ANIMATED ARROW
                   * Bounces x:[0,6,0] on 1.4s loop.
                   */}
                  <motion.div
                    animate={arrowAnim.animate}
                    transition={arrowAnim.transition}
                  >
                    <ArrowRight
                      className={styles.dashboardBtnIcon}
                      aria-hidden="true"
                    />
                  </motion.div>
                </button>

                {/** Hint text below the button */}
                <p className={styles.dashboardBtnHint}>
                  Press to access your admin panel
                </p>
              </motion.div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}