import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-neutral max-w-none prose-headings:scroll-mt-24 prose-headings:font-display prose-headings:uppercase prose-headings:tracking-wide prose-a:font-bold prose-a:text-brand-700 prose-a:decoration-2 hover:prose-a:bg-accent-200 [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
