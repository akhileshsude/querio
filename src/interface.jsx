import { useState } from "react";

const N8N_WEBHOOK_URL = "https://your-n8n-instance.com/webhook/your-webhook-id";
const N8N_QUESTION_WEBHOOK_URL =
  "https://your-n8n-instance.com/webhook/your-question-webhook-id";

const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;

export default function Interface() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [question, setQuestion] = useState("");
  const [questionStatus, setQuestionStatus] = useState("");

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

      setStatus("Upload complete. Document sent to n8n.");
    } catch (error) {
      console.error(error);
      setStatus(`Upload error: ${error.message}`);
    }
  };

  const handleQuestionSubmit = async () => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setQuestionStatus("Type a question first.");
      return;
    }

    setQuestionStatus("Sending question...");

    try {
      const response = await fetch(N8N_QUESTION_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          source: "querio-chat",
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Question failed: ${response.status} ${text}`);
      }

      setQuestionStatus("Question sent to n8n.");
      setQuestion("");
    } catch (error) {
      console.error(error);
      setQuestionStatus(`Send error: ${error.message}`);
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center text-white/80">
      <h1 className="m-10 mt-15 text-[3vw] tektur">
        {" "}
        Upload a document and ask Question
      </h1>
      <div className="h-screen flex flex-row items-center justify-center gap-10">
        <div className="uploaddoc border border-white/30 rounded-3xl h-[40vw] w-[35vw] p-8 flex flex-col justify-between">
          <div className=" flex flex-col justify-center items-center">
            <p className="mb-6 text-[1.1vw]">
              Upload a document here.(upto to 50 mb)
            </p>
            <input
              id="file-upload"
              type="file"
              accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword"
              className="hidden "
              onChange={handleFileChange}
            />
            <label
              htmlFor="file-upload"
              className="inline-flex mt-[10vw] cursor-pointer rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-[1vw] hover:bg-white/20"
            >
              Select document
            </label>
            <div className="mt-4 text-[0.95vw]  text-white/70">
              {status || "No file selected."}
            </div>
          </div>
          <div className="flex justify-end">
            <button
            type="button"
            onClick={handleUpload}
            className="mt-4 self-start rounded-xl bg-white/80 px-6 py-3 text-[1vw] font-semibold text-black hover:scale-105 transition duration-200"
          >
            Upload
          </button>
          </div>

          
        </div>

        <div className="query border border-white/30 rounded-3xl h-[40vw] w-[35vw] p-8 flex flex-col">
          <div className="mb-6 flex-1 rounded-3xl border border-white/20 bg-black/20 p-4 text-[1vw] text-white/90">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask your question here..."
              className="h-full w-full resize-none rounded-2xl border border-white/20 bg-transparent p-4 text-[1vw] text-white outline-none placeholder:text-white/40"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="text-[0.95vw] text-white/70">
              {questionStatus || "Text-only question box."}
            </div>
            <button
              type="button"
              onClick={handleQuestionSubmit}
              className="rounded-xl bg-white/80 px-6 py-3 text-[1vw] font-semibold text-black hover:scale-105 transition duration-200"
            >
              Send Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
