// =============================================================================
// LoginPage
// Centered card layout with glassmorphism for user authentication
// =============================================================================

import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Zap, Mail, Lock, Loader2 } from "lucide-react";
import { createLogger } from "../utils/logger";
import toast from "react-hot-toast";

const logger = createLogger("LoginPage");

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    setIsLoading(true);
    try {
      await login({ email: email.trim(), password });
      toast.success("Welcome back!");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      logger.error("Login failed", message);
      toast.error("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      {/* Background gradient decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#EF4444]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#EF4444]/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#EF4444] rounded-2xl mb-4 shadow-lg shadow-[#EF4444]/25">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">
            Welcome back
          </h1>
          <p className="text-[#94A3B8] mt-1 text-sm">
            Sign in to your AdSyncPro account
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#1E293B]/80 backdrop-blur-xl border border-[#334155] rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#94A3B8] mb-2"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]"
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-11 pr-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                             text-[#F1F5F9] placeholder-[#475569]
                             focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                             transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#94A3B8] mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]"
                />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-11 pr-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                             text-[#F1F5F9] placeholder-[#475569]
                             focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                             transition-colors"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4
                         bg-[#EF4444] hover:bg-[#DC2626] text-white font-semibold
                         rounded-lg transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed
                         shadow-lg shadow-[#EF4444]/20 hover:shadow-[#EF4444]/30"
              id="login-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Register link */}
          <p className="text-center mt-6 text-sm text-[#94A3B8]">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="text-[#EF4444] hover:text-[#F87171] font-medium transition-colors"
              id="register-link"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
