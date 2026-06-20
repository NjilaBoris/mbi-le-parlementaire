// components/Hero.tsx
import dayjs from "dayjs";
import Image from "next/image";
import Link from "next/link";

const CATEGORY_LABELS: Record<string, string> = {
  politics: "Politics",
  parliament: "Parliament",
  "local-governance": "Local Governance",
  elections: "Elections",
  "economy-society": "Economy & Society",
  "youth-spotlight": "Youth Spotlight",
};

type HeroProps = {
  slug: string;
  title: string;
  category: string;
  coverImage: string | null;
  content: string;
  createdAt: Date | string;
  author?: { name: string } | null;
};

const Hero = ({ slug, title, category, coverImage, content, createdAt, author }: HeroProps) => {
  return (
    <Link href={`/blog/${slug}`} className="block h-full w-full px-px">
      <section>
        <div className="mx-auto flex flex-col gap-10 md:max-w-2xl lg:max-w-5xl">
          <div className="group mx-auto flex flex-col items-center gap-3 max-lg:flex-col-reverse lg:flex-row">
            <div className="flex-1 group-hover:cursor-pointer">
              <div className="mb-6 flex items-center gap-4">
                <span className="rounded-md bg-red-100 px-3 py-1 text-sm font-medium capitalize text-red-600">
                  {CATEGORY_LABELS[category] ?? category}
                </span>
                <span className="text-sm text-gray-500">
                  {dayjs(createdAt).format("D MMMM YYYY")}
                </span>
                {author?.name && (
                  <span className="text-sm text-gray-500">By {author.name}</span>
                )}
              </div>
              <h1 className="text-2xl font-extralight leading-tight text-gray-900 decoration-1 underline-offset-4 group-hover:underline md:text-3xl">
                {title}
              </h1>
              <p className="mt-6 line-clamp-3 text-balance text-base leading-relaxed text-gray-600 md:text-lg lg:max-w-xl">
                {content}
              </p>
            </div>
            <div className="relative h-72 w-full flex-1 overflow-hidden rounded-2xl lg:flex-2">
              {coverImage ? (
                <Image src={coverImage} alt={title} fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-sm text-zinc-400">
                  No image
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Link>
  );
};

export default Hero;