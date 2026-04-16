// =============================================================================
// RegisterPage
// Full registration form aligned with POST /auth/register
// =============================================================================

import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Zap, Mail, Lock, User, Building2, Loader2 } from "lucide-react";
import { createLogger } from "../utils/logger";
import type { UserType } from "../types";
import toast from "react-hot-toast";

const logger = createLogger("RegisterPage");

const USER_TYPES = [
  { value: "content_creator", label: "Content Creator" },
  { value: "business_owner", label: "Business Owner" },
  { value: "visitor", label: "Visitor" },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    email: "",
    name: "",
    password: "",
    business_name: "",
    user_type: "content_creator",
  });
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.email.trim() || !form.name.trim() || !form.password.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      await register({
        email: form.email.trim(),
        name: form.name.trim(),
        password: form.password,
        business_name: form.business_name.trim(),
        user_type: form.user_type as UserType,
      });
      toast.success("Account created! Please sign in.");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Registration failed";
      logger.error("Registration failed", message);
      toast.error("Registration failed. Email may already be in use.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      {/* Background gradient decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#EF4444]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#EF4444]/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#EF4444] rounded-2xl mb-4 shadow-lg shadow-[#EF4444]/25">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">
            Create your account
          </h1>
          <p className="text-[#94A3B8] mt-1 text-sm">
            Get started with AdSyncPro
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#1E293B]/80 backdrop-blur-xl border border-[#334155] rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-medium text-[#94A3B8] mb-2"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]"
                />
                <input
                  id="register-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="John Creator"
                  required
                  className="w-full pl-11 pr-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                             text-[#F1F5F9] placeholder-[#475569]
                             focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                             transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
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
                  id="register-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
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
                htmlFor="register-password"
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
                  id="register-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="Min 8 characters"
                  required
                  minLength={8}
                  className="w-full pl-11 pr-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                             text-[#F1F5F9] placeholder-[#475569]
                             focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                             transition-colors"
                />
              </div>
            </div>

            {/* Business Name */}
            <div>
              <label
                htmlFor="register-business"
                className="block text-sm font-medium text-[#94A3B8] mb-2"
              >
                Business Name
              </label>
              <div className="relative">
                <Building2
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]"
                />
                <input
                  id="register-business"
                  type="text"
                  value={form.business_name}
                  onChange={(e) => updateField("business_name", e.target.value)}
                  placeholder="Creator Studio"
                  className="w-full pl-11 pr-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                             text-[#F1F5F9] placeholder-[#475569]
                             focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                             transition-colors"
                />
              </div>
            </div>

            {/* User Type */}
            <div>
              <label
                htmlFor="register-user-type"
                className="block text-sm font-medium text-[#94A3B8] mb-2"
              >
                Account Type
              </label>
              <select
                id="register-user-type"
                value={form.user_type}
                onChange={(e) => updateField("user_type", e.target.value)}
                className="w-full px-4 py-2.5 bg-[#0F172A] border border-[#334155] rounded-lg
                           text-[#F1F5F9] appearance-none
                           focus:outline-none focus:border-[#EF4444] focus:ring-1 focus:ring-[#EF4444]
                           transition-colors cursor-pointer"
              >
                {USER_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 mt-2
                         bg-[#EF4444] hover:bg-[#DC2626] text-white font-semibold
                         rounded-lg transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed
                         shadow-lg shadow-[#EF4444]/20 hover:shadow-[#EF4444]/30"
              id="register-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Login link */}
          <p className="text-center mt-6 text-sm text-[#94A3B8]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#EF4444] hover:text-[#F87171] font-medium transition-colors"
              id="login-link"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
