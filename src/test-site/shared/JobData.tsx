import type { SiteJob } from "./site-job";

/** The job data many listings embed for search engines. */
export function JobData({ job, skills }: { job: SiteJob; skills?: string[] }) {
  const content = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.about, ...job.responsibilities, ...job.requirements].join("\n"),
    identifier: { "@type": "PropertyValue", name: job.company, value: job.id },
    hiringOrganization: { "@type": "Organization", name: job.company },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "IN" },
    },
    skills,
    employmentType: "FULL_TIME",
  }).replaceAll("<", "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: content }} />;
}
