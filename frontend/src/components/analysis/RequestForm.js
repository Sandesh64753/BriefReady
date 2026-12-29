"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Eraser, Sparkles } from "lucide-react";
import Button from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";
import Textarea from "@/components/common/Textarea";
import { submitAnalysisRequest } from "@/services/api";
import {
  EXAMPLE_CLIENT_MESSAGE,
  MAX_CLIENT_MESSAGE_LENGTH,
} from "@/utils/constants";
import { countWords, formatNumber } from "@/utils/helpers";

export default function RequestForm({ onResult }) {
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);

  const charCount = message.length;
  const wordCount = countWords(message);

  function handleClear() {
    setMessage("");
    setValidationError("");
    setApiError("");
    setResponse(null);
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
      setResponse(data);
      if (onResult) onResult(data);
    } catch (err) {
      setApiError(err.message || "Unable to reach the analysis endpoint.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-white">
          Analyse a client request
        </h2>
        <p className="text-sm text-slate-400">
          Paste the client&apos;s email, chat message, or project inquiry below.
          In Phase 1, this validates your input against the FastAPI backend.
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
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400"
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
          className="rounded-md border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-400"
        >
          Your request text will be processed by the configured AI provider when
          analysis is enabled. No database stores your messages in this MVP.
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <Button
            type="button"
            variant="secondaryDark"
            onClick={handleClear}
            disabled={isLoading || (!message && !response && !apiError)}
          >
            <Eraser className="h-4 w-4" />
            Clear Input
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            <Sparkles className="h-4 w-4" />
            {isLoading ? "Validating..." : "Analyse Request"}
          </Button>
        </div>
      </form>

      {isLoading && (
        <LoadingState dark message="Sending request to FastAPI backend..." />
      )}

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-medium">Backend request failed</p>
            <p className="text-xs text-rose-300">{apiError}</p>
          </div>
        </div>
      )}

      {response && (
        <div className="rounded-md border border-teal-800 bg-teal-950/40 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-300">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
            Phase 1 Backend Validation Accepted
          </div>
          <p className="text-sm text-slate-300">{response.message}</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 pt-1 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-slate-400">Phase</dt>
              <dd className="font-mono font-medium text-slate-100">
                {response.phase}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Engine Status</dt>
              <dd className="font-mono font-medium text-slate-100">
                {response.engine_status}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Characters</dt>
              <dd className="font-mono font-medium text-slate-100">
                {response.character_count}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Words</dt>
              <dd className="font-mono font-medium text-slate-100">
                {response.word_count}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
