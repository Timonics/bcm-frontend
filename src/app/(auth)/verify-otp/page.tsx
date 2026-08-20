"use client";

/**
 * verify/page.tsx — Verify Identity Page
 *
 * Shown after login when 2FA is required.
 * User enters the 6-digit code sent to their email.
 * Email and role are read from sessionStorage (set during login flow).
 * Uses useAuth's verifyOtp mutation to complete authentication.
 */

import { useState, useEffect } from "react";
import { motion, Transition } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle, Loader } from "lucide-react";
import { churchInfo } from "@/data/church-info";
import { useAuth } from "@/hooks/useAuth";
import styles from "@/styles/verify.module.css";

/** Card enters from y:50 scale:0.95 opacity:0 */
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

/** Logo spins in */
const logoAnim = {
  initial: { rotate: -180, scale: 0, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  transition: { duration: 0.6, delay: 0.3, ease: "easeOut" } as Transition,
};

/** Title fades up */
const titleAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.4, ease: "easeOut" } as Transition,
};

/** Success banner slides in from y:-10 */
const bannerAnim = {
  initial: { y: -10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.4, delay: 0.5, ease: "easeOut" } as Transition,
};

/** Form fades up */
const formAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.6, ease: "easeOut" } as Transition,
};

/**
 * ChurchLogoWhite
 * White church SVG for use on blue backgrounds.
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

export default function VerifyPage() {
  /** Router for navigation */
  const router = useRouter();

  /** useAuth hook — verifyOtp mutation and loading state */
  const { verifyOtp, isVerifyingOtp } = useAuth();

  /** 6-digit verification code input state */
  const [code, setCode] = useState("");

  /**
   * Email and role read from sessionStorage (set during login flow).
   * Captured once on mount via lazy initial state — NOT re-read on every
   * render. useAuth's verifyOtp onSuccess clears these keys before
   * navigating away, and this component is still mounted during that
   * (client-side route transitions are async); re-reading sessionStorage
   * live would see them as empty right after a successful verification
   * and incorrectly trip the "missing session" redirect below.
   */
  const [email] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("otpEmail") || "" : "",
  );
  const [role] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("otpRole") || "" : "",
  );

  /**
   * Redirect to login if email or role is missing (user might have bypassed flow).
   * This useEffect runs once on mount.
   */
  useEffect(() => {
    if (!email || !role) {
      router.push("/login");
    }
  }, [email, role, router]);

  /**
   * handleCodeChange
   * Only allows numeric input, max 6 characters.
   * Strips any non-digit characters automatically.
   */
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(value);
  };

  /**
   * handleVerify
   * Calls the verifyOtp mutation from useAuth with the correct payload.
   * On success: useAuth handles redirect to /dashboard and clears sessionStorage.
   * On error: useAuth shows a sonner toast automatically.
   */
  const handleVerify = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (code.length !== 6) return;
    // Pass the required payload: email, otpCode, role
    verifyOtp({ email, otpCode: code, role });
  };

  return (
    <div className={styles.pageWrapper}>

      {/** BACKGROUND AMBIENT ORBS */}
      <div className={styles.bgOrbs}>
        <div className={styles.orbTopRight} />
        <div className={styles.orbBottomLeft} />
      </div>

      <div className={styles.contentWrapper}>

        {/**
         * BACK BUTTON ROW
         * Routes back to /login
         */}
        <motion.div
          initial={backAnim.initial}
          animate={backAnim.animate}
          transition={backAnim.transition}
          className={styles.backRow}
        >
          <button
            onClick={() => router.push("/login")}
            className={styles.backBtn}
            aria-label="Back to login page"
          >
            <ArrowLeft className={styles.backIcon} aria-hidden="true" />
            Back to Login
          </button>
        </motion.div>

        {/**
         * VERIFY CARD
         * White card — same style as login card.
         */}
        <motion.div
          initial={cardAnim.initial}
          animate={cardAnim.animate}
          transition={cardAnim.transition}
          className={styles.card}
        >

          {/** CARD HEADER — logo + title + subtitle */}
          <div className={styles.cardHeader}>
            <motion.div
              initial={logoAnim.initial}
              animate={logoAnim.animate}
              transition={logoAnim.transition}
              className={styles.logoBox}
            >
              <ChurchLogoWhite />
            </motion.div>

            <motion.div
              initial={titleAnim.initial}
              animate={titleAnim.animate}
              transition={titleAnim.transition}
            >
              <h1 className={styles.cardTitle}>Verify Your Identity</h1>
              <p className={styles.cardSubtitle}>
                Enter the verification code sent to your email
              </p>
            </motion.div>
          </div>

          {/**
           * CODE SENT SUCCESS BANNER
           * Always shown on this page since the user
           * arrived here after credentials were accepted.
           * Shows the email address the code was sent to.
           */}
          <motion.div
            initial={bannerAnim.initial}
            animate={bannerAnim.animate}
            transition={bannerAnim.transition}
            className={styles.successBanner}
          >
            <CheckCircle className={styles.successIcon} aria-hidden="true" />
            <div className={styles.successBannerText}>
              <p className={styles.successBannerTitle}>Code Sent!</p>
              <p className={styles.successBannerDesc}>
                A 6-digit verification code has been sent to{" "}
                <strong>{email || "your email address"}</strong>
              </p>
            </div>
          </motion.div>

          {/**
           * VERIFY FORM
           * Single large OTP code input + submit button.
           */}
          <motion.form
            initial={formAnim.initial}
            animate={formAnim.animate}
            transition={formAnim.transition}
            onSubmit={handleVerify}
            className={styles.form}
            noValidate
          >

            {/** OTP CODE INPUT */}
            <div className={styles.fieldGroup}>
              <label htmlFor="code" className={styles.fieldLabel}>
                Verification Code
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                value={code}
                onChange={handleCodeChange}
                placeholder="000000"
                className={styles.codeInput}
                maxLength={6}
                disabled={isVerifyingOtp}
                autoComplete="one-time-code"
                autoFocus
              />
            </div>

            {/** SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isVerifyingOtp || code.length !== 6}
              className={styles.submitBtn}
            >
              {isVerifyingOtp ? (
                <>
                  <Loader className={styles.spinnerIcon} aria-hidden="true" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Continue
                  <ArrowRight className={styles.btnIcon} aria-hidden="true" />
                </>
              )}
            </button>

            {/** BACK TO LOGIN LINK */}
            <button
              type="button"
              onClick={() => router.push("/login")}
              className={styles.backToLoginBtn}
            >
              <ArrowLeft width={16} height={16} aria-hidden="true" />
              Back to Login
            </button>

          </motion.form>

        </motion.div>

        {/** HELP TEXT below the card */}
        <p className={styles.helpText}>
          Need help? Contact your system administrator
        </p>

      </div>
    </div>
  );
}