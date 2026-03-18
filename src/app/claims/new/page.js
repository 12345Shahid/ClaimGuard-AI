"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function NewClaimPage() {
  const router = useRouter();
  const [claimText, setClaimText] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  const sampleClaim = `Retailer: Walmart
Order ID: ORD-1001
Claim Amount: $12,500.00
Reason: Shortage — 50 units of Organic Granola Bars (SKU-A100) were not received.
Date Filed: March 15, 2026
Additional Notes: Our warehouse confirms receipt of only 450 units out of the 500 ordered. We are deducting $12,500.00 from the next invoice payment.`;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!claimText.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/claims/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimText: claimText.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze claim");
      }

      // Redirect to the claim detail page
      router.push(`/claims/${data.claimId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (event) => {
        setClaimText(event.target.result);
      };
      reader.readAsText(file);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Submit New Claim</h1>
        <p className="text-muted-foreground mt-1">
          Paste or upload a retailer claim for AI-powered analysis
        </p>
      </div>

      {/* Drag and drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragOver
            ? "border-emerald bg-emerald/5"
            : "border-border/50 hover:border-border"
        }`}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${
              dragOver ? "bg-emerald/10" : "bg-muted/30"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={dragOver ? "text-emerald" : "text-muted-foreground"}
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Drop a claim document here
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports .txt files — or paste claim text below
            </p>
          </div>
        </div>
      </div>

      {/* Claim input form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="glass-card overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border/50">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Claim Text</CardTitle>
              <button
                type="button"
                onClick={() => setClaimText(sampleClaim)}
                className="text-xs text-emerald hover:text-emerald-light transition-colors font-medium"
              >
                Load Sample Claim ↗
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Textarea
              id="claim-text-input"
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder={`Paste the retailer claim details here...\n\nExample:\nRetailer: Walmart\nOrder ID: ORD-1001\nClaim Amount: $12,500.00\nReason: Shortage — 50 units were not received.`}
              className="min-h-[200px] bg-input/30 border-border/50 focus:border-emerald/50 resize-none font-mono text-sm leading-relaxed"
            />
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            <p className="font-medium">Analysis Failed</p>
            <p className="mt-1 opacity-80">{error}</p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            The AI will extract claim details, cross-reference shipping records,
            and generate a dispute if applicable.
          </p>
          <Button
            type="submit"
            disabled={!claimText.trim() || loading}
            className="bg-emerald hover:bg-emerald-light text-navy font-semibold px-6 disabled:opacity-40 transition-all duration-200"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                Analyze Claim
              </span>
            )}
          </Button>
        </div>
      </form>

      {/* How it works */}
      <Card className="glass-card overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border/50">
          <CardTitle className="text-base font-semibold">How It Works</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Extract",
                desc: "AI parses the claim to extract retailer, order ID, amount, and reason code.",
              },
              {
                step: "02",
                title: "Compare",
                desc: "Cross-references shipping records to verify if the claim is valid or invalid.",
              },
              {
                step: "03",
                title: "Dispute",
                desc: "If invalid, a formal dispute letter is drafted for your review and approval.",
              },
            ].map((item) => (
              <div key={item.step} className="space-y-2">
                <span className="text-xs font-bold text-emerald/60 tracking-widest">
                  STEP {item.step}
                </span>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
