"use client";

import { useState } from "react";
import { AlertCircle, Eraser, Sparkles } from "lucide-react";
import Button from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";
import Textarea from "@/components/common/Textarea";
import { submitAnalysisRequest } from "@/services/api";
import {
  EXAMPLE_CLIENT_MESSAGE,
  MAX_CLIENT_MESSAGE_LENGTH,
} from "@/utils/constants";
import { countWords, formatNumber } from "@/utils/helpers";

export default function RequestForm({ onResult, onClearResult }) {
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const charCount = message.length;
  const wordCount = countWords(message);

  function handleClear() {
    setMessage("");
    setValidationError("");
    setApiError("");
    if (onClearResult) onClearResult();
  }

  function handleLoadExample() {
    setMessage(EXAMPLE_CLIENT_MESSAGE);
    setValidationError("");
    setApiError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = message.trim();

    if (!trimmed) {
      setValidationError("Please enter a client message before analysing.");
      return;
    }

    if (trimmed.length > MAX_CLIENT_MESSAGE_LENGTH) {
      setValidationError(
        `Message exceeds the ${formatNumber(MAX_CLIENT_MESSAGE_LENGTH)} character limit.`
      );
      return;
    }

    setValidationError("");
    setApiError("");
    setIsLoading(true);

    try {
      const data = await submitAnalysisRequest(trimmed);
      if (onResult) onResult(data, trimmed);
    } catch (err) {
      setApiError(err.message || "Unable to complete requirement analysis.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold text-white">
          Analyse a client request
        </h2>
        <p className="text-base text-slate-300">
          Paste the client&apos;s email, chat message, or project inquiry below.
          BriefReady extracts requirements with AI and verifies every quote in
          Python.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          id="client-message"
          label="Original client message"
          dark
          rows={8}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (validationError) setValidationError("");
          }}
          placeholder="Hi, I need a modern website for my bakery where customers can order products online. I need it soon, but my budget is limited..."
          error={validationError}
          aria-describedby="privacy-note message-counts"
        />

        <div
          id="message-counts"
          className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-400"
        >
          <span>
            {formatNumber(charCount)} / {formatNumber(MAX_CLIENT_MESSAGE_LENGTH)}{" "}
            characters &middot; {formatNumber(wordCount)} words
          </span>
          <button
            type="button"
            onClick={handleLoadExample}
            className="font-medium text-teal-400 hover:text-teal-300 hover:underline"
          >
            Load example message
          </button>
        </div>

        <p
          id="privacy-note"
          className="rounded-md border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300"
        >
          Your request text is sent to the configured AI provider for
          requirement extraction. No database stores your messages and no
          request text is logged.
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <Button
            type="button"
            variant="secondaryDark"
            onClick={handleClear}
            disabled={isLoading || (!message && !apiError)}
          >
            <Eraser className="h-4 w-4" />
            Clear Input
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            <Sparkles className="h-4 w-4" />
            {isLoading ? "Analysing..." : "Analyse Request"}
          </Button>
        </div>
      </form>

      {isLoading && (
        <LoadingState
          dark
          message="Extracting requirements and verifying supporting evidence..."
        />
      )}

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-medium">Analysis failed</p>
            <p className="text-xs text-rose-300">{apiError}</p>
          </div>
        </div>
      )}
    </section>
  );
}
