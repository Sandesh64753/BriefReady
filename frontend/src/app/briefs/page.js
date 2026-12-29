import { FileText } from "lucide-react";
import BriefEditor from "@/components/brief/BriefEditor";
import EmptyState from "@/components/common/EmptyState";
import AppLayout from "@/components/layout/AppLayout";

export default function BriefsPage() {
  return (
    <AppLayout title="Project Briefs">
      <div className="space-y-8">
        <EmptyState
          dark
          icon={FileText}
          title="No saved briefs in this MVP"
          description="BriefReady operates without a database in the initial MVP to protect client privacy. Generated briefs are reviewed and exported within your active session."
          actionLabel="Start a New Analysis"
          actionHref="/analyze"
        />

        <div className="space-y-3">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white">
              Document-Style Brief Editor (Phase 1 Structural Preview)
            </h2>
            <p className="text-xs text-slate-400">
              Below is the structured document layout that Phase 3 will populate
              and allow you to edit and approve.
            </p>
          </div>
          <BriefEditor />
        </div>
      </div>
    </AppLayout>
  );
}
