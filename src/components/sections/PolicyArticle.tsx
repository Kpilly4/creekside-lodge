import type { ReactNode } from "react";
import Link from "next/link";

type PolicyArticleProps = {
  title: string;
  introduction: ReactNode;
  sections: readonly { heading: string; body: ReactNode }[];
  children?: ReactNode;
};

export function PolicyArticle({ title, introduction, sections, children }: PolicyArticleProps) {
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]">{title}</h1>
      <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{introduction}</p>
      <div className="mt-9 space-y-6 border-t border-border pt-8">
        {sections.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="mb-2 text-2xl">{heading}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{body}</p>
          </section>
        ))}
        {children}
        <section>
          <h2 className="mb-2 text-2xl">Questions</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            <Link href="/contact" className="text-foreground underline underline-offset-4">Contact us</Link> with any questions.
          </p>
        </section>
      </div>
    </article>
  );
}
