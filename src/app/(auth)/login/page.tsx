"use client";

/**
 * login/page.tsx — Admin Login Page
 *
 * Centered card layout on a gradient background.
 * Fields: email, password (with show/hide), role select.
 * Uses useAuth hook for login mutation.
 * Navigates to /dashboard/welcome on success.
 * Navigates to /auth/verify if 2FA is required (future).
 */

import { useState } from "react";
import { motion, Transition } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Loader,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { churchInfo } from "@/data/church-info";
import { useAuth } from "@/hooks/useAuth";
import styles from "@/styles/login.module.css";

/** Card enters from y:50 scale:0.9 opacity:0 */
const cardAnim = {
  initial: { y: 50, opacity: 0, scale: 0.95 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: { duration: 0.5, ease: "easeOut" } as Transition,
};

/** Back button slides in from the left */
const backAnim = {
  initial: { x: -30, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.1, ease: "easeOut" } as Transition,
};

/** Logo spins in from rotate:-180 scale:0 */
const logoAnim = {
  initial: { rotate: -180, scale: 0, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  transition: {
    duration: 0.6,
    delay: 0.3,
    ease: "easeOut",
  } as Transition,
};

/** Title fades up from y:16 */
const titleAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.4, ease: "easeOut" } as Transition,
};

/** Form fades up from y:16 */
const formAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.5, ease: "easeOut" } as Transition,
};

/** Error banner slides in from y:-10 */
const errorAnim = {
  initial: { y: -10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.3, ease: "easeOut" } as Transition,
};

/**
 * ChurchLogoWhite
 * White variant of the church SVG — used on blue backgrounds.
 */
function ChurchLogoWhite() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="32"
      height="32"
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

export default function LoginPage() {
  /** Router for programmatic navigation */
  const router = useRouter();

  /** useAuth hook — provides login mutation and loading state */
  const { login, isLoggingIn } = useAuth();

  /** Form field state */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

  /** Controls password visibility toggle */
  const [showPassword, setShowPassword] = useState(false);

  /** Local error message state — shown in red banner */
  const [error, setError] = useState("");

  /**
   * handleSubmit
   * Validates all fields before calling the login mutation.
   * Role is UI-only — not sent to backend.
   * Backend team owns session and token management.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    /** Validate all fields are filled */
    if (!email || !password || !role) {
      setError("Please fill in all required fields.");
      return;
    }

    /** Validate email format */
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    /** Validate password minimum length */
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    /** Call login mutation — only email and password sent to backend */
    login({ email, password });
  };

  return (
    /**
     * PAGE WRAPPER
     * Full viewport, gradient background,
     * overflow hidden to contain ambient orbs
     */
    <div className={styles.pageWrapper}>

      {/**
       * BACKGROUND AMBIENT ORBS
       * Same soft blue glow as the home page.
       * Pointer-events none — never blocks clicks.
       */}
      <div className={styles.bgOrbs}>
        <div className={styles.orbTopRight} />
        <div className={styles.orbBottomLeft} />
      </div>

      {/**
       * CONTENT WRAPPER
       * Centers card vertically and horizontally.
       * Flex column so back button sits above card.
       */}
      <div className={styles.contentWrapper}>

        {/**
         * BACK BUTTON ROW
         * "← Back to Home" — routes back to landing page.
         * Aligned to max-width of the card below it.
         */}
        <motion.div
          initial={backAnim.initial}
          animate={backAnim.animate}
          transition={backAnim.transition}
          className={styles.backRow}
        >
          <button
            onClick={() => router.push("/")}
            className={styles.backBtn}
            aria-label="Back to home page"
          >
            <ArrowLeft className={styles.backIcon} aria-hidden="true" />
            Back to Home
          </button>
        </motion.div>

        {/**
         * LOGIN CARD
         * White rounded card — main auth content.
         * Enters from y:50 scale:0.95 on page load.
         */}
        <motion.div
          initial={cardAnim.initial}
          animate={cardAnim.animate}
          transition={cardAnim.transition}
          className={styles.card}
        >

          {/**
           * CARD HEADER
           * Logo + title + subtitle stacked centered.
           */}
          <div className={styles.cardHeader}>

            {/**
             * LOGO BOX
             * Blue rounded square with white church SVG.
             * Spins in from rotate:-180 scale:0.
             */}
            <motion.div
              initial={logoAnim.initial}
              animate={logoAnim.animate}
              transition={logoAnim.transition}
              className={styles.logoBox}
            >
              <ChurchLogoWhite />
            </motion.div>

            {/**
             * TITLE & SUBTITLE
             * "Admin Login" + church name/branch below.
             * Fades up from y:16 at delay 0.4s.
             */}
            <motion.div
              initial={titleAnim.initial}
              animate={titleAnim.animate}
              transition={titleAnim.transition}
            >
              <h1 className={styles.cardTitle}>Admin Login</h1>
              <p className={styles.cardSubtitle}>
                {churchInfo.name} — {churchInfo.branch}
              </p>
            </motion.div>

          </div>

          {/**
           * ERROR BANNER
           * Only shown when error state is not empty.
           * Slides in from y:-10 with animation.
           */}
          {error && (
            <motion.div
              initial={errorAnim.initial}
              animate={errorAnim.animate}
              transition={errorAnim.transition}
              className={styles.errorBanner}
              role="alert"
            >
              {error}
            </motion.div>
          )}

          {/**
           * LOGIN FORM
           * Email → Password → Role → Submit button.
           * Fades up from y:16 at delay 0.5s.
           */}
          <motion.form
            initial={formAnim.initial}
            animate={formAnim.animate}
            transition={formAnim.transition}
            onSubmit={handleSubmit}
            className={styles.form}
            noValidate
          >

            {/** EMAIL FIELD */}
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.fieldLabel}>
                Email Address
              </label>
              <div className={styles.inputWrapper}>
                <Mail className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className={styles.input}
                  disabled={isLoggingIn}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/** PASSWORD FIELD with show/hide toggle */}
            <div className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.fieldLabel}>
                Password
              </label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${styles.input} ${styles.inputPassword}`}
                  disabled={isLoggingIn}
                  autoComplete="current-password"
                  required
                />
                {/**
                 * PASSWORD TOGGLE BUTTON
                 * Switches between text and password input type.
                 * Eye / EyeOff icon from lucide-react.
                 */}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={styles.inputIconRight}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword
                    ? <EyeOff width={18} height={18} />
                    : <Eye width={18} height={18} />
                  }
                </button>
              </div>
            </div>

            {/**
             * ROLE SELECT FIELD
             * UI-only — helps identify the user's intent.
             * Role value is NOT sent to the backend.
             * Backend determines actual role from the token.
             */}
            <div className={styles.fieldGroup}>
              <label htmlFor="role" className={styles.fieldLabel}>
                Role
              </label>
              <div className={styles.selectWrapper}>
                <User className={styles.inputIcon} aria-hidden="true" />
                <Select
                  value={role}
                  onValueChange={setRole}
                  disabled={isLoggingIn}
                  required
                >
                  <SelectTrigger
                    id="role"
                    className={styles.selectTrigger}
                  >
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super-admin">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotRed}`} />
                        Super Admin
                      </div>
                    </SelectItem>
                    <SelectItem value="admin">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotOrange}`} />
                        Admin
                      </div>
                    </SelectItem>
                    <SelectItem value="leadership">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotBlue}`} />
                        Leadership
                      </div>
                    </SelectItem>
                    <SelectItem value="viewer">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotGreen}`} />
                        Viewer
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/**
             * SUBMIT BUTTON
             * Shows spinner + "Signing In..." when loading.
             * Disabled during loading state.
             */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className={styles.submitBtn}
            >
              {isLoggingIn ? (
                <>
                  <Loader className={styles.spinnerIcon} aria-hidden="true" />
                  Signing In...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className={styles.btnIcon} aria-hidden="true" />
                </>
              )}
            </button>

          </motion.form>

          {/**
           * CARD FOOTER NOTE
           * Divider + 2FA note below the form.
           */}
          <div className={styles.cardFooter}>
            <p className={styles.cardFooterNote}>
              Secure admin access with two-factor authentication
            </p>
          </div>

        </motion.div>

        {/**
         * HELP TEXT
         * Below the card — contact system admin.
         */}
        <p className={styles.helpText}>
          Need help? Contact your system administrator
        </p>

      </div>
    </div>
  );
}