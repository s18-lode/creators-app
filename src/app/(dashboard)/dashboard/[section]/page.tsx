import { notFound } from "next/navigation";
import { WrenchIcon } from "@phosphor-icons/react/dist/ssr";

import { EmptyState } from "@/features/bookings/components/states";
import { PageContainer, PageHeader } from "@/features/dashboard/components/page-header";
import { COMING_SOON_SECTIONS } from "@/features/dashboard/nav";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return { title: COMING_SOON_SECTIONS.get(section) ?? "Not found" };
}

export default async function ComingSoonPage({ params }: Props) {
  const { section } = await params;
  const title = COMING_SOON_SECTIONS.get(section);
  if (!title) notFound();

  return (
    <PageContainer>
      <PageHeader title={title} />
      <EmptyState
        icon={<WrenchIcon />}
        title="Coming soon"
        description="This section isn't part of the current designs. Bookings and onboarding are fully working."
      />
    </PageContainer>
  );
}
