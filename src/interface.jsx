import { useState } from "react";
import Answers from "./answers.jsx";

const N8N_WEBHOOK_URL =
  "http://localhost:5678/webhook-test/5c7009a2-c470-4d5f-b13f-e4f275187254";
const N8N_QUESTION_WEBHOOK_URL =
  "http://localhost:5678/webhook-test/f7918d4f-9a51-4667-b2f3-38d0f50ecc6c";

const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;

const extractAnswerText = (value) => {
  if (typeof value === "string") {
    return value
      .replace(/\\r\\n/g, "\n")
      .replace(/\\n/g, "\n")
      .trim();
  }

  if (Array.isArray(value)) {
    const parts = value.map((item) => extractAnswerText(item)).filter(Boolean);
    return parts.join("\n\n");
  }

  if (value && typeof value === "object") {
    const preferredKeys = [
      "output",
      "answer",
      "text",
      "response",
      "result",
      "message",
      "content",
      "reply",
      "summary",
      "data",
      "value",
      "body",
      "payload",
    ];

    for (const key of preferredKeys) {
      if (key in value) {
        const extracted = extractAnswerText(value[key]);
        if (extracted) {
          return extracted;
        }
      }
    }

    const stringEntries = Object.entries(value).filter(
      ([, nestedValue]) =>
        typeof nestedValue === "string" && nestedValue.trim(),
    );

    if (stringEntries.length === 1) {
      return extractAnswerText(stringEntries[0][1]);
    }

    for (const [key, nestedValue] of Object.entries(value)) {
      if (
        key === "question" ||
        key === "filename" ||
        key === "source" ||
        key === "timestamp"
      ) {
        continue;
      }

      const extracted = extractAnswerText(nestedValue);
      if (extracted) {
        return extracted;
      }
    }
  }

  return "";
};

export default function Interface() {
  const [file, setFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [questionStatus, setQuestionStatus] = useState("");
  const [questionLoading, setQuestionLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0] ?? null;
    if (selectedFile && selectedFile.size > MAX_UPLOAD_SIZE) {
      setFile(null);
      setStatus("File is too large. Maximum upload size is 50 MB.");
      return;
    }

    setFile(selectedFile);
    setStatus(selectedFile ? `Selected: ${selectedFile.name}` : "");
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus("Please choose a document first.");
      return;
    }

    setUploading(true);
    setStatus("Uploading document...");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("filename", file.name);

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Upload failed: ${response.status} ${text}`);
      }

      setUploadedFile({ name: file.name, size: file.size });
      setFile(null);
      setStatus("Upload complete. Document sent to n8n.");
    } catch (error) {
      console.error(error);
      setStatus(`Upload error: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFile(null);
    setStatus("");
    setQuestionStatus("");
    setChatHistory([]);
  };

  const handleQuestionSubmit = async () => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setQuestionStatus("Type a question first.");
      return;
    }

    if (!uploadedFile) {
      setQuestionStatus("Please upload a document first.");
      return;
    }

    setQuestionLoading(true);
    setQuestionStatus("Sending question...");

    try {
      const response = await fetch(N8N_QUESTION_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          filename: uploadedFile.name,
          source: "querio-chat",
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Question failed: ${response.status} ${text}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const rawText = await response.text();
      let answerData = "";

      if (rawText) {
        if (
          contentType.includes("application/json") ||
          rawText.trim().startsWith("{") ||
          rawText.trim().startsWith("[")
        ) {
          try {
            const json = JSON.parse(rawText);
            answerData = extractAnswerText(json);
          } catch {
            answerData = rawText;
          }
        } else {
          answerData = rawText;
        }
      }

      const resolvedAnswer =
        answerData || rawText || "No answer returned from n8n.";
      setChatHistory((prev) => [
        ...prev,
        { question: trimmedQuestion, answer: resolvedAnswer },
      ]);
      setQuestionStatus("Answer received from n8n.");
      setQuestion("");
    } catch (error) {
      console.error(error);
      setQuestionStatus(`Send error: ${error.message}`);
    } finally {
      setQuestionLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 text-white/80">
      <h1 className="mb-8 text-[3vw] tektur">
        Upload a document and ask Question
      </h1>
      <div className="flex w-full max-w-[1400px] flex-row items-stretch justify-center gap-6">
        <div className="flex w-[38vw] min-w-[320px] flex-col gap-6">
          <div className="uploaddoc border border-white/30 rounded-3xl h-[19vw] min-h-[260px] p-8 flex flex-col justify-center">
            <div className="flex flex-1 flex-col justify-center">
              <p className="mb-6 text-[1.1vw]">
                Upload a text document here.(up to 10 MB and less than 50 pages)
              </p>

              {!uploadedFile && (
                <>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex mx-40 cursor-pointer rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-[1vw] hover:bg-white/20 justify-center"
                  >
                    Select document
                  </label>
                  <div className="mt-4 text-[0.95vw] text-white/70 flex justify-center">
                    {status || "No file selected."}
                  </div>
                </>
              )}

              {uploadedFile && (
                <div className="mt-4 text-[0.95vw] text-white/80">
                  <div className="mb-2">Uploaded file:</div>
                  <div className="mb-2">{uploadedFile.name}</div>
                  <div className="mb-2 text-[0.9vw] text-white/60">
                    {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="mt-2 rounded-md px-3 py-2 bg-white/10 border border-white/20 text-[0.95vw] hover:bg-white/20"
                  >
                    Remove file
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-end justify-between gap-4">
              <div className="text-[0.9vw] text-white/60 flex items-center gap-2">
                {uploading && (
                  <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-transparent" />
                )}
                <span>{status}</span>
              </div>
              <button
                type="button"
                onClick={handleUpload}
                disabled={!file || !!uploadedFile || uploading}
                className={`rounded-xl bg-white/80 px-6 py-3 text-[1vw] font-semibold text-black hover:scale-105 transition duration-200 ${!file || uploadedFile || uploading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>

          <div className="query border border-white/30 rounded-3xl h-[19vw] min-h-[260px] p-8 flex flex-col">
            <div className="mb-6 flex-1 rounded-3xl border border-white/20 bg-black/20 p-4 text-[1vw] text-white/90 relative">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask your question here..."
                disabled={!uploadedFile}
                className={`h-full w-full resize-none rounded-2xl border border-white/20 bg-transparent p-4 text-[1vw] text-white outline-none placeholder:text-white/40 ${!uploadedFile ? "opacity-60" : ""}`}
              />
              {!uploadedFile && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-white/40">
                  Upload a document first to ask questions
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-[0.95vw] text-white/70 flex items-center gap-2">
                {questionLoading && (
                  <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-transparent" />
                )}
                <span>{questionStatus || "Text-only question box."}</span>
              </div>
              <button
                type="button"
                onClick={handleQuestionSubmit}
                disabled={!uploadedFile || questionLoading}
                className={`rounded-xl bg-white/80 px-6 py-3 text-[1vw] font-semibold text-black hover:scale-105 transition duration-200 ${!uploadedFile || questionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {questionLoading ? "Sending..." : "Send Question"}
              </button>
            </div>
          </div>
        </div>

        <div className="w-[42vw] min-w-[320px]">
          <div className="h-[40vw] min-h-[560px] rounded-3xl border border-white/30 bg-black/10 p-4">
            <Answers
              answer={
                chatHistory.length > 0
                  ? chatHistory[chatHistory.length - 1].answer
                  : ""
              }
              history={chatHistory}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
