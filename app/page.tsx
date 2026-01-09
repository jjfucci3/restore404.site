"use client";

import { useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.ok) {
        setSuccess(true);
        setEmail("");
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono flex items-center justify-center relative overflow-hidden">
      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="h-full w-full bg-gradient-to-b from-transparent via-green-400 to-transparent bg-[length:100%_4px] [animation:scanline_8s_linear_infinite]"></div>
      </div>

      <div className="relative z-10 max-w-2xl w-full px-6">
        {/* ERROR badge with jitter */}
        <div className="mb-8 flex items-center gap-3">
          <span className="text-red-500 text-xs font-bold tracking-wider [animation:jitter_3s_ease-in-out_infinite]">
            ERROR
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">
          404: page not found
        </h1>

        <p className="text-green-400/70 text-lg md:text-xl mb-12">
          restore pending
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="leave your email to be notified about progress"
              disabled={loading || success}
              className="flex-1 bg-black border border-green-400/30 px-4 py-3 text-green-400 placeholder-green-400/40 focus:outline-none focus:border-green-400/60 transition-colors disabled:opacity-50"
              required
            />
            <button
              type="submit"
              disabled={loading || success}
              className="px-6 py-3 bg-green-400/10 border border-green-400/30 text-green-400 hover:bg-green-400/20 hover:border-green-400/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {loading ? "submitting..." : success ? "submitted" : "submit"}
            </button>
          </div>

          {error && (
            <p className="text-red-500 text-sm [animation:fadeIn_0.3s_ease-in]">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-400 text-sm [animation:fadeIn_0.3s_ease-in] flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-green-400 [animation:blink_1s_step-end_infinite]"></span>
              email registered. awaiting patch...
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
