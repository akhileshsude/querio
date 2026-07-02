export default function Answers({ answer, history = [] }) {
  return (
    <div className="h-full rounded-3xl border border-white/20 bg-white/5 p-6 text-[1vw] text-white/90 overflow-y-auto">
      <div className="mb-3 text-[1.05vw] font-semibold text-white">Answer</div>
      {history.length > 0 ? (
        <div className="space-y-4">
          {history.map((entry, index) => (
            <div key={`${entry.question}-${index}`} className="space-y-1">
              <div className="text-[0.9vw] font-semibold text-white/90">
                Q: {entry.question}
              </div>
              <div className="whitespace-pre-wrap wrap-break-word text-[0.9vw] text-white/80">
                A: {entry.answer}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="whitespace-pre-wrap wrap-break-word text-[0.95vw] text-white/80">
          {answer ||
            "No answer yet. Ask a question after uploading a document."}
        </div>
      )}
    </div>
  );
}
