"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  useResendVerificationMutation,
  useVerifyEmailMutation,
} from "@/redux/auth/authApi";

const RESEND_COOLDOWN = 60;
const CODE_LENGTH = 6;

const VerifyEmail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const mailFailed = searchParams.get("mail") === "failed";

  const [digits, setDigits] = useState<string[]>(
    Array(CODE_LENGTH).fill("")
  );
  const [cooldown, setCooldown] = useState(0);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const [verifyEmail, { isLoading, isSuccess, isError, error }] =
    useVerifyEmailMutation();
  const [
    resendVerification,
    { isLoading: isResending, isSuccess: resendSuccess, isError: resendError, error: resendErr },
  ] = useResendVerificationMutation();

  const code = digits.join("");

  useEffect(() => {
    if (!email) {
      toast.error("Missing email address. Please register again.");
      router.push("/register");
    }
  }, [email, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (isSuccess) {
      toast.success("Email verified successfully!");
      router.push("/dashboard");
    }
  }, [isSuccess, router]);

  useEffect(() => {
    if (isError && error) {
      const data = "data" in error ? (error.data as any) : null;
      const message =
        data?.errors?.code?.[0] ||
        data?.message ||
        "The verification code is invalid or has expired.";

      toast.error(message);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputsRef.current[0]?.focus();
    }
  }, [isError, error]);

  useEffect(() => {
    if (resendSuccess) {
      toast.success("A new verification code has been sent.");
      setCooldown(RESEND_COOLDOWN);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputsRef.current[0]?.focus();
    }
  }, [resendSuccess]);

  useEffect(() => {
    if (resendError && resendErr) {
      const data = "data" in resendErr ? (resendErr.data as any) : null;
      toast.error(
        data?.errors?.email?.[0] ||
          data?.message ||
          "Could not resend the code. Please try again shortly."
      );
    }
  }, [resendError, resendErr]);

  const submitCode = (value: string) => {
    if (value.length !== CODE_LENGTH) {
      toast.error("Please enter the full 6-digit code");
      return;
    }
    verifyEmail({ email, code: value });
  };

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    const next = [...digits];
    cleaned.split("").forEach((char, offset) => {
      if (index + offset < CODE_LENGTH) next[index + offset] = char;
    });
    setDigits(next);

    const nextIndex = Math.min(index + cleaned.length, CODE_LENGTH - 1);
    inputsRef.current[nextIndex]?.focus();

    const joined = next.join("");
    if (joined.length === CODE_LENGTH) {
      submitCode(joined);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      e.preventDefault();
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);
    if (!pasted) return;

    const next = Array(CODE_LENGTH).fill("");
    pasted.split("").forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();

    if (pasted.length === CODE_LENGTH) {
      submitCode(pasted);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCode(code);
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending) return;
    resendVerification({ email });
  };

  return (
    <div className="tw:min-h-screen tw:bg-gradient-to-br tw:from-blue-50 tw:to-indigo-100 tw:flex tw:items-center tw:justify-center tw:p-4">
      <div className="tw:max-w-md tw:w-full">
        <div className="tw:bg-white tw:rounded-2xl tw:shadow-xl tw:p-8">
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
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="tw:text-2xl tw:font-bold tw:text-gray-900 tw:mb-2">
              Verify Your Email
            </h2>
            <p className="tw:text-gray-600 tw:text-sm">
              We sent a 6-digit code to
              <br />
              <span className="tw:font-medium tw:text-gray-800">
                {email || "your email"}
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="tw:space-y-6">
            {mailFailed && (
              <div className="tw:p-4 tw:rounded-lg tw:text-sm tw:bg-amber-50 tw:text-amber-800 tw:border tw:border-amber-200">
                We couldn&apos;t send the verification email. Check the address
                is correct, then tap{" "}
                <span className="tw:font-semibold">Resend code</span> below.
              </div>
            )}
            <div className="tw:flex tw:justify-center tw:gap-2 sm:tw:gap-3">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="tw:w-11 tw:h-14 tw:text-center tw:text-xl tw:font-semibold tw:text-gray-900 tw:border tw:border-gray-300 tw:rounded-lg tw:outline-0 tw:transition-all tw:focus:ring-2 tw:focus:ring-blue-500 tw:focus:border-transparent"
                  aria-label={`Digit ${index + 1}`}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length !== CODE_LENGTH}
              className={`tw:w-full tw:py-3 tw:px-4 tw:rounded-lg tw:font-medium tw:text-white tw:transition-all tw:duration-200 ${
                isLoading || code.length !== CODE_LENGTH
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
                  Verifying...
                </span>
              ) : (
                "Verify Email"
              )}
            </button>
          </form>

          <div className="tw:mt-6 tw:text-center tw:text-sm tw:text-gray-600">
            Didn&apos;t receive the code?{" "}
            {cooldown > 0 ? (
              <span className="tw:text-gray-400">
                Resend in {cooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="tw:font-medium tw:text-blue-600 tw:hover:text-blue-500 tw:transition-colors disabled:tw:opacity-60"
              >
                {isResending ? "Sending..." : "Resend code"}
              </button>
            )}
          </div>

          <p className="tw:mt-4 tw:text-center tw:text-xs tw:text-gray-500">
            The code expires in 15 minutes. Please check your Spam folder if you
            don&apos;t see it.
          </p>

          <div className="tw:mt-6 tw:text-center">
            <p className="tw:text-gray-600 tw:text-sm">
              Wrong email address?{" "}
              <button
                type="button"
                onClick={() => router.push("/register")}
                className="tw:font-medium tw:text-blue-600 tw:hover:text-blue-500 tw:transition-colors"
              >
                Register again
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
