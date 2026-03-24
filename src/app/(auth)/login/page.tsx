"use client";

/**
 * login/page.tsx — Admin Login Page
 *
 * Centered card layout on a gradient background.
 * Fields: email, password (with show/hide), role select.
 * Uses useAuth hook for login mutation.
 * Navigates to /dashboard/welcome on success.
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

/** Card enters from y:50 scale:0.95 opacity:0 on page load */
const cardAnim = {
  initial: { y: 50, opacity: 0, scale: 0.95 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: { duration: 0.5, ease: "easeOut" } as Transition,
};

/** Back button slides in from x:-30 opacity:0 */
const backAnim = {
  initial: { x: -30, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.1, ease: "easeOut" } as Transition,
};

/** Logo spins in from rotate:-180 scale:0 opacity:0 */
const logoAnim = {
  initial: { rotate: -180, scale: 0, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  transition: { duration: 0.6, delay: 0.3, ease: "easeOut" } as Transition,
};

/** Title and subtitle fade up from y:16 opacity:0 */
const titleAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.4, ease: "easeOut" } as Transition,
};

/** Form fields fade up from y:16 opacity:0 */
const formAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.5, ease: "easeOut" } as Transition,
};

/** Error banner slides in from y:-10 opacity:0 */
const errorAnim = {
  initial: { y: -10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.3, ease: "easeOut" } as Transition,
};

/**
 * ChurchLogoWhite
 * Custom SVG church icon with white stroke.
 * Used on blue/dark backgrounds.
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

export default function LoginPage() {
  /** Router instance for programmatic navigation */
  const router = useRouter();

  /** useAuth hook — login mutation and loading state */
  const { login, isLoggingIn } = useAuth();

  /** Email input state */
  const [email, setEmail] = useState("");

  /** Password input state */
  const [password, setPassword] = useState("");

  /** Role select state — UI only, not sent to backend */
  const [role, setRole] = useState("");

  /** Toggles password field between text and password type */
  const [showPassword, setShowPassword] = useState(false);

  /** Local error message — displayed in the red error banner */
  const [error, setError] = useState("");

  /**
   * handleSubmit
   * Runs client-side validation before calling login.
   * Role is UI-only — backend determines role from token.
   * Only email and password are sent to the backend.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    /** Check all fields are filled */
    if (!email || !password || !role) {
      setError("Please fill in all required fields.");
      return;
    }

    /** Validate email format with regex */
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    /** Enforce minimum password length */
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    /**
     * Call login mutation.
     * On success: useAuth redirects to /dashboard/welcome
     * and stores adminName in localStorage for greeting.
     * On error: useAuth shows a sonner toast automatically.
     */
    login({ email, password });
  };

  return (
    /**
     * PAGE WRAPPER
     * Full viewport, gradient bg matching home page.
     * overflow:hidden contains the ambient orbs.
     */
    <div className={styles.pageWrapper}>

      {/**
       * BACKGROUND AMBIENT ORBS
       * Decorative blurred circles — same as home page.
       * pointer-events:none so they never block clicks.
       */}
      <div className={styles.bgOrbs}>
        {/* Top-right soft blue ambient orb */}
        <div className={styles.orbTopRight} />
        {/* Bottom-left primary blue ambient orb */}
        <div className={styles.orbBottomLeft} />
      </div>

      {/**
       * CONTENT WRAPPER
       * Centers everything vertically and horizontally.
       * Flex column so back button sits above the card.
       */}
      <div className={styles.contentWrapper}>

        {/**
         * BACK BUTTON ROW
         * "← Back to Home" ghost button.
         * Aligned to the same max-width as the card.
         * Slides in from x:-30 on page load.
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
         * White rounded card — main auth container.
         * Enters from y:50 scale:0.95 opacity:0 on load.
         */}
        <motion.div
          initial={cardAnim.initial}
          animate={cardAnim.animate}
          transition={cardAnim.transition}
          className={styles.card}
        >

          {/**
           * CARD HEADER
           * Blue logo box + "Admin Login" title +
           * church name/branch subtitle. All centered.
           */}
          <div className={styles.cardHeader}>

            {/**
             * LOGO BOX
             * Blue gradient rounded square.
             * Spins in from rotate:-180 scale:0 on load.
             * Contains white church SVG icon.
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
             * TITLE + SUBTITLE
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
           * Only renders when error state has content.
           * Slides in from y:-10 with spring animation.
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
           * Email → Password (with toggle) → Role → Submit.
           * Entire form fades up from y:16 at delay 0.5s.
           */}
          <motion.form
            initial={formAnim.initial}
            animate={formAnim.animate}
            transition={formAnim.transition}
            onSubmit={handleSubmit}
            className={styles.form}
            noValidate
          >

            {/**
             * EMAIL FIELD
             * Standard email input with Mail icon on left.
             * font-size 16px — prevents iOS zoom on focus.
             */}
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

            {/**
             * PASSWORD FIELD
             * Lock icon on left, Eye/EyeOff toggle on right.
             * Toggle switches input type text ↔ password.
             * font-size 16px — prevents iOS zoom on focus.
             */}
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
                 * PASSWORD VISIBILITY TOGGLE
                 * tabIndex:-1 so tab order skips this button.
                 * Uses Eye icon when hidden, EyeOff when visible.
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
             * UI-only — not sent to backend.
             * Backend derives role from the auth token.
             * Uses shadcn Select with Radix under the hood.
             * User icon positioned absolutely on the left.
             */}
            <div className={styles.fieldGroup}>
              <label htmlFor="role" className={styles.fieldLabel}>
                Role
              </label>
              <div className={styles.selectWrapper}>
                {/* Left icon — positioned absolute in CSS */}
                <User className={styles.inputIcon} aria-hidden="true" />
                <Select
                  value={role}
                  onValueChange={setRole}
                  disabled={isLoggingIn}
                >
                  <SelectTrigger
                    id="role"
                    className={styles.selectTrigger}
                    style={{ paddingLeft: "44px" }}
                  >
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Super Admin — red dot indicator */}
                    <SelectItem value="super-admin">
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}>
                        <span className={`${styles.roleDot} ${styles.roleDotRed}`} />
                        Super Admin
                      </div>
                    </SelectItem>
                    {/* Admin — orange dot indicator */}
                    <SelectItem value="admin">
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}>
                        <span className={`${styles.roleDot} ${styles.roleDotOrange}`} />
                        Admin
                      </div>
                    </SelectItem>
                    {/* Leadership — blue dot indicator */}
                    <SelectItem value="leadership">
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}>
                        <span className={`${styles.roleDot} ${styles.roleDotBlue}`} />
                        Leadership
                      </div>
                    </SelectItem>
                    {/* Viewer — green dot indicator */}
                    <SelectItem value="viewer">
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}>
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
             * Full width, blue, 52px tall.
             * Shows Loader spinner + "Signing In..." when loading.
             * Disabled while isLoggingIn is true.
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
           * Thin divider then centered muted 2FA note.
           * Reassures user that login is secure.
           */}
          <div className={styles.cardFooter}>
            <p className={styles.cardFooterNote}>
              Secure admin access with two-factor authentication
            </p>
          </div>

        </motion.div>

        {/**
         * HELP TEXT
         * Sits below the card.
         * Directs users to contact their system admin.
         */}
        <p className={styles.helpText}>
          Need help? Contact your system administrator
        </p>

      </div>
    </div>
  );
}