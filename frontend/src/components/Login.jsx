import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";

import { auth, googleProvider } from "../firebase/firebase";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      alert("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email, password);
        alert("Account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        alert("Login successful!");
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset email sent. Please check your inbox.");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl p-8">

        <h1 className="text-3xl font-bold text-white text-center">
          AI Vehicle Health Tracker
        </h1>

        <p className="text-slate-400 text-center mt-2 mb-8">
          {isSignup ? "Create your account" : "Login to continue"}
        </p>

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 rounded-lg bg-slate-700 text-white outline-none border border-slate-600 focus:border-cyan-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* Password */}
        <div className="relative">

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full p-3 rounded-lg bg-slate-700 text-white outline-none border border-slate-600 focus:border-cyan-500 pr-12"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>

        </div>

        {/* Forgot Password */}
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

        <div className="my-6 flex items-center">
          <div className="flex-1 border-t border-slate-600"></div>
          <span className="mx-3 text-slate-400 text-sm">OR</span>
          <div className="flex-1 border-t border-slate-600"></div>
        </div>

        <button
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white py-3 rounded-lg font-semibold transition"
        >
          Continue with Google
        </button>

        <button
          onClick={() => setIsSignup(!isSignup)}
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