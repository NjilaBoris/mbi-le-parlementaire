
import { Card } from "@/components/Card";
import Hero from "@/components/Hero";
import { getArticles } from "@/lib/actions/article.action";


const CATEGORY = "local-governance" as const;

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string }>;
}) => {
  const { page, pageSize } = await searchParams;

  const { items, page: currentPage, totalPages } = await getArticles({
    category: CATEGORY,
    page: Number(page) || 1,
    pageSize: Number(pageSize) || 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [featured, ...rest] = items;

  return (
    <>
      <section className="flex w-full min-h-full flex-col-reverse justify-center gap-4 sm:flex-row sm:items-center">
        {featured ? (
          <Hero {...featured} key={featured.id} />
        ) : (
          <p className="text-gray-500 text-center w-full">No articles yet</p>
        )}
      </section>

      <section className="h-full w-full py-10 space-y-4">
        {rest.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            {rest.map((article) => (
              <Card {...article} key={article.id} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-10">No more articles</p>
        )}
      </section>

    </>
  );
};

export default Page;