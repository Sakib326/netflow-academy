"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLoginMutation } from "@/redux/auth/authApi";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [login, { isLoading, isError, isSuccess, error }] = useLoginMutation();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(formData);
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success("Logged in successfully");
      router.push("/dashboard");
    }
    if (isError && error) {
      const errorData =
        "data" in error ? (error.data as any) : null;

      // Unverified account — send the user to the verification screen.
      if (errorData?.errors?.email?.[0]?.toLowerCase().includes("verify")) {
        toast.error(errorData.errors.email[0]);
        router.push(
          `/verify-email?email=${encodeURIComponent(formData.email)}`
        );
        return;
      }

      if ("status" in error) {
        toast.error(errorData?.message || `Error: ${error.status}`);
      } else if ("message" in error) {
        toast.error(error.message || "Login failed");
      } else {
        toast.error("Login failed");
      }
    }
  }, [isError, isSuccess, router, error, formData.email]);

  return (
    <div className="tw:min-h-screen tw:bg-gradient-to-br tw:from-blue-50 tw:to-indigo-100 tw:flex tw:items-center tw:justify-center tw:p-4">
      <div className="tw:max-w-lg tw:w-full">
        <div className="tw:bg-white tw:rounded-2xl tw:shadow-xl tw:p-8">
          {/* Header */}
          <div className="tw:text-center tw:mb-8">
            <div className="tw:mx-auto tw:w-16 tw:h-16 tw:bg-gradient-to-r tw:from-blue-500 tw:to-indigo-600 tw:rounded-full tw:flex tw:items-center tw:justify-center tw:mb-4">
              <svg
                className="tw:w-8 tw:h-8 tw:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <h2 className="tw:text-2xl tw:font-bold tw:text-gray-900 tw:mb-2">
              Welcome Back
            </h2>
            <p className="tw:text-gray-600">Login to continue your journey</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="tw:space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="tw:block tw:text-sm tw:font-medium tw:text-gray-700 tw:mb-2"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="tw:w-full tw:px-4 tw:py-3 tw:border tw:rounded-lg tw:border-gray-300 tw:focus:ring-2 tw:focus:ring-blue-500 tw:focus:border-transparent tw:outline-0"
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="tw:block tw:text-sm tw:font-medium tw:text-gray-700 tw:mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="tw:w-full tw:outline-0 tw:px-4 tw:py-3 tw:border tw:rounded-lg tw:border-gray-300 tw:focus:ring-2 tw:focus:ring-blue-500 tw:focus:border-transparent"
                placeholder="Enter your password"
                required
              />
              <div className="tw:mt-2 tw:text-right">
                <Link
                  href="/forgot-password"
                  className="tw:text-sm tw:text-blue-600 tw:hover:text-blue-500 tw:transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`tw:w-full tw:py-3 tw:px-4 tw:rounded-lg tw:font-medium tw:text-white tw:transition-all tw:duration-200 ${
                isLoading
                  ? "tw:bg-gray-400 tw:cursor-not-allowed"
                  : "tw:bg-gradient-to-r tw:from-blue-500 tw:to-indigo-600 tw:hover:from-blue-600 tw:hover:to-indigo-700 tw:focus:outline-none tw:focus:ring-2 tw:focus:ring-blue-500 tw:focus:ring-offset-2 tw:transform tw:hover:scale-[1.02] active:tw:scale-[0.98]"
              }`}
            >
              {isLoading ? (
                <span className="tw:flex tw:items-center tw:justify-center">
                  <svg
                    className="tw:animate-spin tw:-ml-1 tw:mr-2 tw:h-4 tw:w-4 tw:text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="tw:opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="tw:opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Logging in...
                </span>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="tw:mt-8 tw:text-center">
            <p className="tw:text-gray-600">
              Don’t have an account?{" "}
              <Link
                href="/register"
                className="tw:font-medium tw:text-blue-600 tw:hover:text-blue-500 tw:transition-colors"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
