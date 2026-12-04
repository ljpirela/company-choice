import { Suspense } from "react";
import CandidatesDashboard from "@/components/CandidatesDashboard";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-10 text-center text-sm text-gray-400">
          Cargando panel de candidaturas...
        </div>
      }
    >
      <CandidatesDashboard />
    </Suspense>
  );
}