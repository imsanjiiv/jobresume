import { Helmet } from "react-helmet-async";
import shareImage from "@/assets/job-resume-share.jpg.asset.json";

interface SEOProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const SITE_URL = "https://jobresume.lovable.app";
const SHARE_IMAGE_URL = `${SITE_URL}${shareImage.url}`;

export default function SEO({ title, description, path, jsonLd }: SEOProps) {
  const url = `${SITE_URL}${path}`;
  const lds = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Job Resume" />
      <meta property="og:image" content={SHARE_IMAGE_URL} />
      <meta property="og:image:secure_url" content={SHARE_IMAGE_URL} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Job Resume — Free resume builder with 17 templates, AI and ATS tools, PDF and Word export." />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={SHARE_IMAGE_URL} />
      <meta name="twitter:image:alt" content="Job Resume — Build your resume. Land your next job." />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {lds.map((ld, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(ld)}
        </script>
      ))}
    </Helmet>
  );
}
