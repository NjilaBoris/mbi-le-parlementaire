// app/page.tsx
import { Metadata } from "next";


import { Card, Title } from "@/components/Card";
import { getArticles } from "@/lib/actions/article.action";
import Hero from "@/components/Hero";


export const metadata: Metadata = {
  title: "Le Parlementaire | Home",
  description:
    "Stay informed with the latest articles on politics, parliament, local governance, economy, and youth issues.",
  icons: "/Group2.svg",
};

const CATEGORY_SECTIONS = [
  { category: "parliament", title: "Parliament" },
  { category: "politics", title: "Politics" },
  { category: "local-governance", title: "Local Governance" },
  { category: "economy-society", title: "Economy & Society" },
  { category: "youth-spotlight", title: "Youth Spotlight" },
  { category: "elections", title: "Elections" },
] as const;

async function Home() {

  const featuredResult = await getArticles({
    category: "politics",
    pageSize: 1,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const featured =
    featuredResult.items[0] ?? (await getArticles({ pageSize: 1 })).items[0] ?? null;

  const sections = await Promise.all(
    CATEGORY_SECTIONS.map((section) =>
      getArticles({
        category: section.category,
        pageSize: 6,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    ),
  );

  return (
    <>
      <section className="flex w-full min-h-full flex-col-reverse justify-center gap-4 sm:flex-row sm:items-center">
        {featured ? (
          <Hero {...featured} key={featured.id} />
        ) : (
          <p className="text-gray-500 text-center">No article yet</p>
        )}
      </section>

      {CATEGORY_SECTIONS.map((section, index) => {
        const articles = sections[index].items;
        return (
          <section key={section.category} className="h-full w-full py-10 space-y-4">
            <Title title={section.title} id={section.category} />
            {articles.length ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                {articles.map((article) => (
                  <Card {...article} key={article.id} />
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-10">No article yet</p>
            )}
          </section>
        );
      })}
    </>
  );
}

export default Home;