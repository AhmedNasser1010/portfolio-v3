import { Container, Gallery, ScreenshotCarousel } from "@/components/ui";
import { cleanLink } from "@/lib/utils/cleanLink";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FaGithub, FaLongArrowAltLeft } from "react-icons/fa";
import { IoEarthSharp } from "react-icons/io5";
import Loading from "./loading";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { styleEnAr } from "@/lib/utils/styleEnAr";
import { CONSTANTS, PROJECTS } from "@/constants";
import { Metadata } from "next";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const { project } = await params;

  const t = await getTranslations({
    locale,
    namespace: "ProjectPage",
  });
  const projectsT = await getTranslations({ locale, namespace: "Projects" });

  const currentProject = PROJECTS.find((p) => p.slug === project);

  if (!currentProject) {
    return {
      title: "Project Not Found",
    };
  }

  const description = projectsT.raw(`${project}.description`) as string;

  return {
    metadataBase: new URL(CONSTANTS.baseUrl),
    title: currentProject.title,
    description,

    alternates: {
      canonical: `${CONSTANTS.baseUrl}/${locale}/projects/${project}`,
      languages: {
        en: `${CONSTANTS.baseUrl}/en/projects/${project}`,
        ar: `${CONSTANTS.baseUrl}/ar/projects/${project}`,
      },
    },

    openGraph: {
      title: currentProject.title,
      description,
      url: `${CONSTANTS.baseUrl}/${locale}/projects/${project}`,
      type: "article",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [
        {
          url: `${CONSTANTS.baseUrl}${currentProject.ogImage}`,
          width: 1200,
          height: 630,
          alt: currentProject.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: currentProject.title,
      description,
      images: [`${CONSTANTS.baseUrl}${currentProject.ogImage}`],
    },
  };
}

interface Props {
  params: Promise<{ project: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    project: project.slug,
  }));
}

export default async function ProjectPage({ params }: Props) {
  const locale = await getLocale();
  setRequestLocale(locale);
  const t = await getTranslations("ProjectPage");
  const projectsT = await getTranslations("Projects");
  const { project } = await params;

  const currentProject = PROJECTS.find((p) => p.slug === project);

  if (!currentProject) {
    notFound();
  }

  const summary = projectsT.raw(`${project}.summary`) as string;
  const description = projectsT.raw(`${project}.description`) as string;

  const projectStructuredData = {
    "@context": "https://schema.org/",
    "@type": "CreativeWork",
    name: currentProject.title,
    description,
    url: `${CONSTANTS.baseUrl}/${locale}/projects/${project}`,
    image: `${CONSTANTS.baseUrl}${currentProject.ogImage}`,
    author: {
      "@type": "Person",
      name: "Ahmed Nasser",
      url: `${CONSTANTS.baseUrl}/${locale}`,
    },
    technology: currentProject.technologies,
    codeRepository: currentProject.github,
  };

  const breadcrumbStructuredData = {
    "@context": "https://schema.org/",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${CONSTANTS.baseUrl}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: currentProject.title,
        item: `${CONSTANTS.baseUrl}/${locale}/projects/${project}`,
      },
    ],
  };

  return (
    <Suspense fallback={<Loading />}>
      <Container>
        <main className="relative min-h-screen py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(181,181,181,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(181,181,181,0.2) 1px, transparent 1px)",
              backgroundSize: "90px 90px",
              backgroundPosition: "top left",
            }}
          />
          <div className="mb-12">
            <div className="flex items-center justify-between mb-3">
              <Link href={`/#${currentProject.slug}`}>
                <FaLongArrowAltLeft
                  className={`${styleEnAr(locale, "", "-scale-x-100")} text-[#b5b5b5]`}
                />
              </Link>
              <span
                className={`${styleEnAr(locale, "font-futura", "font-myriad")} text-lg`}
              >
                {t("backToProjects")}
              </span>
            </div>
            <span className="block w-full border-b border-[#b5b5b5]"></span>
          </div>

          <div className="flex flex-col justify-center items-center text-center mb-12">
            <div className="w-full">
              <h1 className="text-3xl font-futura font-bold mb-4">
                {currentProject.title}
              </h1>
              <p className="mb-6 text-[#545454] mx-auto w-5/6 md:w-full">
                {summary}
              </p>
            </div>

            {currentProject.video ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="none"
                className="w-fit h-[300px] md:h-[400px] mb-6 object-cover pointer-events-none shadow-xl rounded-2xl"
              >
                <source src={currentProject.video} type="video/mp4" />
              </video>
            ) : (
              <div className="w-full max-w-[720px] aspect-video mb-6 overflow-hidden rounded-2xl shadow-xl">
                <ScreenshotCarousel
                  images={currentProject.gallery.map((image, index) => ({
                    src: image,
                    alt: `${currentProject.title} screenshot ${index + 1}`,
                  }))}
                  priority
                  showDots
                  interactive
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="h-full w-full"
                />
              </div>
            )}
          </div>

          <div className="md:flex md:flex-row-reverse md:items-start md:justify-between md:gap-8 md:mb-12">
            <div className="w-full md:flex-1">
              <h3
                className={`${styleEnAr(locale, "font-futura", "font-montserrat")} text-3xl mb-4`}
              >
                {t("description")}
              </h3>
              <p className="mb-6 text-[#545454]">
                {description}
              </p>
            </div>

            <div className="w-full md:w-[320px] md:shrink-0">
              <div>
                <h3
                  className={`${styleEnAr(locale, "font-futura", "font-montserrat")} text-3xl mb-4`}
                >
                  {t("technologies")}
                </h3>
                <div className="flex flex-wrap gap-2 mt-4 mb-6">
                  {currentProject.technologies.map((tech, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-[#e0e0e0] text-sm rounded-md font-bold shadow-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                {currentProject.view && (
                  <div className="mb-6">
                    <div className="flex items-center mb-2">
                      <IoEarthSharp className="text-[#b5b5b5] text-3xl" />
                      <h4 className="font-futura text-xl pl-2">{t("website")}</h4>
                    </div>

                    <a
                      href={currentProject.view}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block font-mono text-sm font-bold"
                    >
                      {cleanLink(currentProject.view)}
                    </a>
                  </div>
                )}
                <div>
                  <div className="flex items-center mb-2">
                    <FaGithub className="text-[#b5b5b5] text-3xl" />
                    <h4 className="font-futura text-xl pl-2">{t("github")}</h4>
                  </div>

                  <a
                    href={currentProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block font-mono text-sm font-bold"
                  >
                    {cleanLink(currentProject.github)}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3
              className={`${styleEnAr(locale, "font-futura", "font-montserrat")} text-3xl mb-4`}
            >
              {t("gallery")}
            </h3>
            <div>
              <Gallery
                images={currentProject.gallery.map((image, index) => ({
                  src: image,
                  alt: `${currentProject.title} screenshot ${index + 1}`,
                }))}
                title={currentProject.title}
              />
            </div>
          </div>
        </main>
      </Container>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([projectStructuredData, breadcrumbStructuredData]),
        }}
      />
    </Suspense>
  );
}
