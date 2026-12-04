import { Suspense } from "react";
import CandidateDetailView from "@/components/CandidateDetailView";

interface CandidateDetailPageProps {
  params: Promise<{ id: string }>;
}

async function CandidateDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CandidateDetailView candidateId={id} />;
}

export default function CandidateDetailPage({
  params,
}: CandidateDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-12 text-center text-sm text-gray-400">
          Cargando ficha de la candidatura...
        </div>
      }
    >
      <CandidateDetailLoader params={params} />
    </Suspense>
  );
}