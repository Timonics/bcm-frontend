"use client";

/**
 * login/page.tsx — Admin Login Page
 *
 * Centered card layout on a gradient background.
 * Fields: email, password (with show/hide), role select.
 * Uses useAuth hook for login mutation.
 * Navigates to /verify-otp on success.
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

const cardAnim = {
  initial: { y: 50, opacity: 0, scale: 0.95 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: { duration: 0.5, ease: "easeOut" } as Transition,
};

const backAnim = {
  initial: { x: -30, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.1, ease: "easeOut" } as Transition,
};

const logoAnim = {
  initial: { rotate: -180, scale: 0, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  transition: { duration: 0.6, delay: 0.3, ease: "easeOut" } as Transition,
};

const titleAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.4, ease: "easeOut" } as Transition,
};

const formAnim = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay: 0.5, ease: "easeOut" } as Transition,
};

const errorAnim = {
  initial: { y: -10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.3, ease: "easeOut" } as Transition,
};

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
  const router = useRouter();
  const { login, isLoggingIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email || !password || !role) {
      setError("Please fill in all required fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    login({ email, password, role });
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.bgOrbs}>
        <div className={styles.orbTopRight} />
        <div className={styles.orbBottomLeft} />
      </div>

      <div className={styles.contentWrapper}>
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

        <motion.div
          initial={cardAnim.initial}
          animate={cardAnim.animate}
          transition={cardAnim.transition}
          className={styles.card}
        >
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
              <h1 className={styles.cardTitle}>Admin Login</h1>
              <p className={styles.cardSubtitle}>
                {churchInfo.name} — {churchInfo.branch}
              </p>
            </motion.div>
          </div>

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

          <motion.form
            initial={formAnim.initial}
            animate={formAnim.animate}
            transition={formAnim.transition}
            onSubmit={handleSubmit}
            className={styles.form}
            noValidate
          >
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
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={styles.inputIconRight}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff width={18} height={18} />
                  ) : (
                    <Eye width={18} height={18} />
                  )}
                </button>
              </div>
            </div>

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
                >
                  <SelectTrigger
                    id="role"
                    className={styles.selectTrigger}
                    style={{ paddingLeft: "44px" }}
                  >
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Super Admin">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotRed}`} />
                        Super Admin
                      </div>
                    </SelectItem>
                    <SelectItem value="Admin">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotOrange}`} />
                        Admin
                      </div>
                    </SelectItem>
                    <SelectItem value="Leadership">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotBlue}`} />
                        Leadership
                      </div>
                    </SelectItem>
                    <SelectItem value="Viewer">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`${styles.roleDot} ${styles.roleDotGreen}`} />
                        Viewer
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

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

          <div className={styles.cardFooter}>
            <p className={styles.cardFooterNote}>
              Secure admin access with two-factor authentication
            </p>
          </div>
        </motion.div>

        <p className={styles.helpText}>
          Need help? Contact your system administrator
        </p>
      </div>
    </div>
  );
}
