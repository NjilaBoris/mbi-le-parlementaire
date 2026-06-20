import ArticleForm from "@/components/ArticleForm";
import { createArticle } from "@/lib/actions/article.action";


export default function NewArticlePage() {
  return (
    <main className="px-4 py-10">
      <ArticleForm action={createArticle} submitLabel="Publish article" />
    </main>
  );
}