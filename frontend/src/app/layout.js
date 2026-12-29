import "./globals.css";

export const metadata = {
  title: "BriefReady — Project Brief Review & Requirement Analysis",
  description:
    "Transform vague client messages into structured, editable, evidence-backed project briefs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
