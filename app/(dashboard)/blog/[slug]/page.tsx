import { notFound } from "next/navigation";
import Image from "next/image";
import { getArticleBySlug } from "@/lib/actions/article.action";


const CATEGORY_LABELS: Record<string, string> = {
  politics: "Politics",
  parliament: "Parliament",
  "local-governance": "Local Governance",
  elections: "Elections",
  "economy-society": "Economy & Society",
  "youth-spotlight": "Youth Spotlight",
};

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article || !article.published) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {article.coverImage && (
        <div className="relative mb-6 h-72 w-full overflow-hidden rounded-lg">
          <Image src={article.coverImage} alt={article.title} fill className="object-cover" />
        </div>
      )}
      <span className="inline-block rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
        {CATEGORY_LABELS[article.category] ?? article.category}
      </span>
      <h1 className="mb-2 mt-2 text-4xl font-bold">{article.title}</h1>
      <p className="mb-8 text-sm text-zinc-500">
        By {article.author?.name ?? "Unknown"} ·{" "}
        {new Date(article.createdAt).toLocaleDateString()}
      </p>
      <div className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
        {article.content}
      </div>
    </main>
  );
}