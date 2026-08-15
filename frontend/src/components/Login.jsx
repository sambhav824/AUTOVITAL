import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  reload,
} from "firebase/auth";

import { auth, googleProvider } from "../firebase/firebase";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // =========================================================
  // GOOGLE LOGIN
  // =========================================================

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      await signInWithPopup(auth, googleProvider);

      // Google already verifies ownership of the Google account.
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // EMAIL SIGNUP / LOGIN
  // =========================================================

  const handleEmailAuth = async () => {
    if (!email || !password) {
      alert("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      // =====================================================
      // CREATE ACCOUNT
      // =====================================================

      if (isSignup) {
        const userCredential =
          await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
          );

        // Send verification email
        await sendEmailVerification(userCredential.user);

        // Immediately sign the user out
        await signOut(auth);

        alert(
          "Account created successfully!\n\n" +
          "A verification email has been sent to your email address.\n\n" +
          "Please open your email and click the verification link before logging in."
        );

        // Switch back to login
        setIsSignup(false);

        return;
      }

      // =====================================================
      // LOGIN
      // =====================================================

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // Refresh Firebase user information
      await reload(userCredential.user);

      // Check email verification
      if (!userCredential.user.emailVerified) {
        await signOut(auth);

        alert(
          "Email not verified.\n\n" +
          "Please check your inbox and click the verification link before logging in."
        );

        return;
      }

      // Verified user
      alert("Login successful!");

    } catch (error) {
      // =====================================================
      // FIREBASE ERROR HANDLING
      // =====================================================

      if (error.code === "auth/email-already-in-use") {
        alert(
          "An account with this email already exists.\n\n" +
          "Please login instead."
        );
      } else if (error.code === "auth/invalid-email") {
        alert("Please enter a valid email address.");
      } else if (error.code === "auth/weak-password") {
        alert(
          "Password is too weak.\n\n" +
          "Please use a stronger password."
        );
      } else if (error.code === "auth/user-not-found") {
        alert(
          "No AutoVital account exists with this email.\n\n" +
          "Please create an account first."
        );
      } else if (error.code === "auth/wrong-password") {
        alert("Incorrect password.");
      } else if (error.code === "auth/invalid-credential") {
        alert(
          "Incorrect email or password."
        );
      } else {
        alert(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // FORGOT PASSWORD
  // =========================================================

  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

      alert(
        "Password reset email sent.\n\n" +
        "Please check your inbox."
      );
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        alert(
          "No AutoVital account exists with this email."
        );
      } else if (error.code === "auth/invalid-email") {
        alert("Please enter a valid email address.");
      } else {
        alert(error.message);
      }
    }
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">

      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl p-8">

        <h1 className="text-3xl font-bold text-white text-center">
          AI Vehicle Health Tracker
        </h1>

        <p className="text-slate-400 text-center mt-2 mb-8">
          {isSignup
            ? "Create your account"
            : "Login to continue"}
        </p>

        {/* EMAIL */}

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 rounded-lg bg-slate-700 text-white outline-none border border-slate-600 focus:border-cyan-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}

        <div className="relative">

          <input
            type={
              showPassword
                ? "text"
                : "password"
            }
            placeholder="Password"
            className="w-full p-3 rounded-lg bg-slate-700 text-white outline-none border border-slate-600 focus:border-cyan-500 pr-12"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword(!showPassword)
            }
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            {showPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>

        </div>

        {/* FORGOT PASSWORD */}

        {!isSignup && (
          <div className="flex justify-end mt-2 mb-5">

            <button
              onClick={handleForgotPassword}
              className="text-sm text-cyan-400 hover:text-cyan-300"
            >
              Forgot Password?
            </button>

          </div>
        )}

        {/* MAIN BUTTON */}

        <button
          disabled={loading}
          onClick={handleEmailAuth}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800 text-white py-3 rounded-lg font-semibold transition"
        >
          {loading
            ? "Please wait..."
            : isSignup
            ? "Create Account"
            : "Login"}
        </button>

        {/* DIVIDER */}

        <div className="my-6 flex items-center">

          <div className="flex-1 border-t border-slate-600"></div>

          <span className="mx-3 text-slate-400 text-sm">
            OR
          </span>

          <div className="flex-1 border-t border-slate-600"></div>

        </div>

        {/* GOOGLE */}

        <button
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white py-3 rounded-lg font-semibold transition"
        >
          Continue with Google
        </button>

        {/* SWITCH LOGIN / SIGNUP */}

        <button
          onClick={() =>
            setIsSignup(!isSignup)
          }
          className="w-full mt-6 text-cyan-400 hover:text-cyan-300 transition"
        >
          {isSignup
            ? "Already have an account? Login"
            : "Don't have an account? Create Account"}
        </button>

      </div>

    </div>
  );
}