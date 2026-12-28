import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export function Rich({ children }: { children: string }) {
  return (
    <div className="rich">
      <Markdown
        skipHtml
        components={{ img: () => null, a: ({ children }) => <>{children}</> }}
        remarkPlugins={[remarkMath]}
        rehypePlugins={[[rehypeKatex, { trust: false, maxExpand: 300, maxSize: 12, strict: "ignore" }]]}
      >
        {children}
      </Markdown>
    </div>
  );
}
