import { createBundledWebsite } from "@/lib/site-studio/website-seed";
import { WebsitePageContent } from "@/lib/site-studio/website-renderer";
import { renderNativeWebsiteSection } from "@/lib/site-studio/native-renderer";
import { readPublicWebsite } from "@/lib/site-studio/website-public";
import { PublishedWebsitePage, publishedWebsiteMetadata } from "@/lib/site-studio/website-page";

// The home page of an installation: its published Site Studio page, or the bundled starter page
// until one is published. Accelerate's own marketing pages, this address included, are served by
// the accelerate-web project (src/lib/marketing-split.ts).
export async function generateMetadata() {
  const published = await publishedWebsiteMetadata("/");
  if (published) return published;
  const { title, description } = createBundledWebsite().pages[0]!.metadata;
  return { title: { absolute: title }, description, alternates: { canonical: "/" } };
}

export default async function HomePage() {
  const website = await readPublicWebsite();
  if (website.mode !== "bootstrap") return <PublishedWebsitePage path="/" />;
  const starter = createBundledWebsite();
  return (
    <WebsitePageContent
      page={starter.pages[0]!}
      assets={starter.assets}
      renderNative={renderNativeWebsiteSection}
    />
  );
}
