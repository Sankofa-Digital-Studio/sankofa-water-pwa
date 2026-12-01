'use client';

import React, { useState } from 'react';
import {
  FileCheck2,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { Dossier, SignedDossier, SignDossierRequest } from '@/types/dossiers.types';
import { FORMAL_DOSSIERS } from '@/lib/constants/dossiers';
import { DossierSelector } from '@/components/dossiers/dossier-selector';
import { DossierViewer } from '@/components/dossiers/dossier-viewer';
import { Button } from '@/components/ui/button';

export default function StakeholderDossiersPage() {
  const [dossiers] = useState<Dossier[]>(FORMAL_DOSSIERS);
  const [selectedCode, setSelectedCode] = useState<string>(FORMAL_DOSSIERS[0]?.code || 'DSR-2024-WW-001');
  const [signedRecords] = useState<Record<string, SignedDossier>>({});
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const activeDossier =
    dossiers.find((d) => d.code === selectedCode) || dossiers[0];

  // FIX THE CRITICAL BUG: Implement handleAuthorizeDossier and persist via POST /api/v1/dossiers/sign
  const handleAuthorizeDossier = async (request: SignDossierRequest) => {
    setIsSigning(true);
    setFeedbackMessage(`Draft ${request.dossierCode}: signing is disabled during evaluation. No signature was saved.`);
    setIsSigning(false);
  };

  const activeSignature = activeDossier ? (signedRecords[activeDossier.code] || null) : null;

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header & Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl print:hidden">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded">
              Formal Strategic Dossiers
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Municipal Financial & Technical Repository
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Matjhabeng Water Intervention Master Dossiers
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-light">
            Draft engineering specifications, illustrative financial cases and proposed approval workflows. Signing is disabled in this evaluation.
          </p>
        </div>

        {/* Global Print / PDF Export Button */}
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              if (typeof window !== 'undefined') window.print();
            }}
            className="text-xs font-semibold"
            data-testid="page-print-button"
          >
            <Printer size={15} className="mr-1.5 text-amber-400" />
            <span>Print Current Dossier</span>
          </Button>
        </div>
      </div>

      {/* 5 Dossier Selector Tabs */}
      <div className="print:hidden">
        <DossierSelector
          dossiers={dossiers}
          selectedCode={selectedCode}
          onSelectCode={(code) => {
            setSelectedCode(code);
            setFeedbackMessage(null);
          }}
        />
      </div>

      {/* Feedback Message */}
      {feedbackMessage && (
        <div
          className="p-3.5 rounded-xl border text-xs flex items-center gap-2 bg-amber-950/80 border-amber-500/60 text-amber-200 print:hidden"
          data-testid="dossier-feedback"
        >
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Active Dossier Viewer with Signing Block */}
      {activeDossier && (
        <DossierViewer
          dossier={activeDossier}
          signedRecord={activeSignature}
          onSignDossier={handleAuthorizeDossier}
          isLoading={isSigning}
        />
      )}

      {/* Print-specific CSS */}
      <style jsx global>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          header,
          footer,
          nav,
          aside,
          button,
          .print\\:hidden {
            display: none !important;
          }
          article {
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  );
}
