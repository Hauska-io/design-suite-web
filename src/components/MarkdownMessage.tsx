import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";
import { useState, memo } from "react";
import { cn } from "@/lib/utils";
import { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

interface MarkdownMessageProps {
  content: string;
  className?: string;
  fromUser?: boolean;
  citations?: string[];
}

const processContentWithCitations = (content: string, citations?: string[]) => {
  if (!citations || citations.length === 0) {
    return content;
  }

  return content.replace(/\[(\d+)\]/g, (match, number) => {
    const citationIndex = parseInt(number) - 1;
    const url = citations[citationIndex];

    if (url) {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-500 dark:text-blue-400 hover:underline hover:text-blue-600 dark:hover:text-blue-300 transition-colors" title="Citation ${number}: ${url}">[${number}]</a>`;
    }

    return match;
  });
};

function MarkdownMessageComponent({
  content,
  className,
  fromUser,
  citations,
}: MarkdownMessageProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const code = String(children).replace(/\n$/, "");

      if (className && match) {
        return (
          <div className="relative group max-w-full">
            <button
              onClick={() => handleCopyCode(code)}
              className="absolute -right-1 top-0 p-1.5 rounded-sm bg-slate-700/50 hover:bg-slate-700/70 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Copy code"
            >
              {copiedCode === code ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 text-slate-300" />
              )}
            </button>
            <div className="max-w-full overflow-x-auto">
              {/* <SyntaxHighlighter
                style={vscDarkPlus}
                language={match[1]}
                customStyle={{
                  margin: 0,
                  maxWidth: "100%",
                  overflowX: "auto",
                }}
                wrapLongLines={true}
              >
                
              </SyntaxHighlighter> */}
              {code}
            </div>
          </div>
        );
      }

      return (
        <code
          className={cn(
            "bg-slate-200 dark:bg-slate-800 rounded px-1 py-0.5 break-words",
            className
          )}
          {...props}
        >
          {children}
        </code>
      );
    },
    ul({ children }) {
      return (
        <ul className="list-disc pl-4 my-3 space-y-2 marker:text-black dark:marker:text-white">
          {children}
        </ul>
      );
    },
    ol({ children }) {
      return (
        <ol className="list-decimal pl-4 my-3 space-y-2 marker:text-black dark:marker:text-white">
          {children}
        </ol>
      );
    },
    li({ children }) {
      return (
        <li className="my-1 flex items-start">
          <span
            className={`mr-2 h-[6px] w-[6px] rounded-full mt-2.5 flex-shrink-0 ${
              fromUser ? "bg-white" : "bg-black dark:bg-white"
            }`}
          />
          <div className="flex-1 [&>p]:mb-0 [&>p]:mt-0">{children}</div>
        </li>
      );
    },
    p({ children }) {
      return <p className="mb-4 last:mb-2">{children}</p>;
    },
    h1({ children }) {
      return <h1 className="text-xl font-bold mt-6 mb-3">{children}</h1>;
    },
    h2({ children }) {
      return <h2 className="text-lg font-bold mt-5 mb-2">{children}</h2>;
    },
    h3({ children }) {
      return <h3 className="text-base font-bold mt-4 mb-2">{children}</h3>;
    },
    blockquote({ children }) {
      return (
        <blockquote className="border-l-4 border-slate-300 dark:border-slate-600 pl-4 py-1 my-3 italic">
          {children}
        </blockquote>
      );
    },
    table({ children }) {
      return (
        <div className="overflow-x-auto my-4">
          <table className="min-w-full divide-y divide-slate-300 dark:divide-slate-700 border border-slate-300 dark:border-slate-700">
            {children}
          </table>
        </div>
      );
    },
    thead({ children }) {
      return (
        <thead className="bg-slate-100 dark:bg-slate-800">{children}</thead>
      );
    },
    tbody({ children }) {
      return (
        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
          {children}
        </tbody>
      );
    },
    tr({ children }) {
      return <tr>{children}</tr>;
    },
    th({ children }) {
      return (
        <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {children}
        </th>
      );
    },
    td({ children }) {
      return (
        <td className="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">
          {children}
        </td>
      );
    },
    a({ children, href }) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 dark:text-blue-400 hover:underline"
        >
          {children}
        </a>
      );
    },
  };

  return (
    <div
      className={cn(
        "prose dark:prose-invert max-w-none prose-p:my-2 prose-headings:mt-4 prose-headings:mb-2 px-1 break-words overflow-wrap-anywhere word-wrap-break-word",
        fromUser &&
          "text-white prose-headings:text-white prose-p:text-white prose-li:text-white prose-strong:text-white prose-em:text-white",
        className
      )}
      style={{ wordWrap: "break-word", overflowWrap: "anywhere" }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={components}
      >
        {processContentWithCitations(content, citations)}
      </ReactMarkdown>
    </div>
  );
}

// Export a memoized version of the component to prevent unnecessary re-renders
export const MarkdownMessage = memo(MarkdownMessageComponent);
