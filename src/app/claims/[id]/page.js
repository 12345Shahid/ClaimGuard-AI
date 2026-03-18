"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase";

const statusStyles = {
  Pending: "status-pending border",
  Investigating: "status-investigating border",
  Disputed: "status-disputed border",
  Resolved: "status-resolved border",
  Valid: "status-valid border",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ClaimDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [claim, setClaim] = useState(null);
  const [dispute, setDispute] = useState(null);
  const [shippingRecord, setShippingRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch claim
        const { data: claimData, error: claimError } = await supabase
          .from("claims")
          .select("*")
          .eq("id", id)
          .single();

        if (claimError) throw claimError;
        setClaim(claimData);

        // Fetch dispute draft
        const { data: disputeData } = await supabase
          .from("dispute_drafts")
          .select("*")
          .eq("claim_id", id)
          .single();

        if (disputeData) {
          setDispute(disputeData);
          setApproved(disputeData.is_approved);
        }

        // Fetch shipping record
        if (claimData?.order_id) {
          const { data: shipData } = await supabase
            .from("shipping_records")
            .select("*")
            .eq("order_id", claimData.order_id)
            .single();

          setShippingRecord(shipData);
        }
      } catch (err) {
        console.error("Failed to fetch claim details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  async function handleApprove() {
    setApproving(true);
    try {
      const res = await fetch(`/api/claims/${id}/approve`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("Failed to approve");

      setApproved(true);
      setClaim((prev) => ({ ...prev, status: "Disputed" }));
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setApproving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex items-center gap-3 text-muted-foreground">
          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading claim details...
        </div>
      </div>
    );
  }

  if (!claim) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
        <p className="font-medium text-lg">Claim not found</p>
        <Link href="/" className="text-emerald hover:text-emerald-light mt-2 text-sm">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const confidenceColor =
    claim.ai_confidence_score >= 80
      ? "#10b981"
      : claim.ai_confidence_score >= 50
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/claims" className="hover:text-foreground transition-colors">
          Claims
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{claim.order_id}</span>
      </div>

      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              Claim: {claim.order_id}
            </h1>
            <Badge
              variant="outline"
              className={`text-xs font-semibold px-2.5 py-0.5 ${statusStyles[claim.status] || ""}`}
            >
              {claim.status}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Filed by {claim.retailer_name} on{" "}
            {formatDate(claim.created_at)}
          </p>
        </div>
        {dispute && !approved && (
          <Button
            onClick={handleApprove}
            disabled={approving}
            className="bg-emerald hover:bg-emerald-light text-navy font-semibold px-6 transition-all duration-200"
          >
            {approving ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Sending...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Approve & Send
              </span>
            )}
          </Button>
        )}
        {approved && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald/10 border border-emerald/30">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm font-semibold text-emerald">
              Dispute Approved & Sent
            </span>
          </div>
        )}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Claim & Shipping comparison */}
        <div className="lg:col-span-2 space-y-6">
          {/* Side-by-side comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Retailer Claim */}
            <Card className="glass-card overflow-hidden">
              <CardHeader className="px-5 py-3 border-b border-border/50 bg-red-custom/5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  Retailer Claim
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    Retailer
                  </p>
                  <p className="text-sm font-medium mt-0.5">{claim.retailer_name}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    Order ID
                  </p>
                  <p className="text-sm font-mono mt-0.5">{claim.order_id}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    Claimed Amount
                  </p>
                  <p className="text-lg font-bold text-red-custom mt-0.5">
                    {formatCurrency(claim.claim_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    Reason
                  </p>
                  <p className="text-sm mt-0.5">{claim.reason}</p>
                </div>
                {claim.raw_claim_text && (
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                      Raw Claim Text
                    </p>
                    <pre className="text-xs mt-1 p-3 rounded-lg bg-muted/20 whitespace-pre-wrap font-mono leading-relaxed text-muted-foreground">
                      {claim.raw_claim_text}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Shipping Record */}
            <Card className="glass-card overflow-hidden">
              <CardHeader className="px-5 py-3 border-b border-border/50 bg-emerald/5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                  Shipping Record
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                {shippingRecord ? (
                  <>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Order ID
                      </p>
                      <p className="text-sm font-mono mt-0.5">
                        {shippingRecord.order_id}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Items Shipped
                      </p>
                      <div className="space-y-1 mt-1">
                        {shippingRecord.items_shipped?.map((item, i) => (
                          <p key={i} className="text-xs text-muted-foreground">
                            {item.name}: <span className="font-semibold text-foreground">{item.quantity}</span> units
                          </p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Items Delivered
                      </p>
                      <div className="space-y-1 mt-1">
                        {shippingRecord.items_delivered?.map((item, i) => (
                          <p key={i} className="text-xs text-muted-foreground">
                            {item.name}: <span className="font-semibold text-foreground">{item.quantity}</span> units
                          </p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Carrier / Tracking
                      </p>
                      <p className="text-sm mt-0.5">
                        {shippingRecord.carrier} — {shippingRecord.tracking_number}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Delivery Date
                      </p>
                      <p className="text-sm mt-0.5">
                        {formatDate(shippingRecord.delivery_date)}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm font-medium">No shipping record found</p>
                    <p className="text-xs mt-1">
                      No record matching order {claim.order_id}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Dispute Email */}
          {dispute && (
            <Card className="glass-card overflow-hidden">
              <CardHeader className="px-5 py-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  Generated Dispute Letter
                  {approved && (
                    <Badge variant="outline" className="status-resolved border ml-2 text-[10px]">
                      Sent
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="bg-muted/10 border-b border-border/30 px-5 py-3">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      <strong className="text-foreground">To:</strong>{" "}
                      {claim.retailer_name} Accounts Payable
                    </span>
                    <span>
                      <strong className="text-foreground">Subject:</strong>{" "}
                      Dispute of Deduction — {claim.order_id}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90 font-[system-ui]">
                    {dispute.generated_email_text}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column — AI Analysis */}
        <div className="space-y-6">
          {/* Confidence Score */}
          {claim.ai_confidence_score && (
            <Card className="glass-card overflow-hidden">
              <CardHeader className="px-5 py-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold">
                  AI Confidence
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex flex-col items-center">
                  {/* Circular gauge */}
                  <div className="relative w-28 h-28">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className="text-muted/30"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke={confidenceColor}
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${(claim.ai_confidence_score / 100) * 264} 264`}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        className="text-2xl font-bold"
                        style={{ color: confidenceColor }}
                      >
                        {claim.ai_confidence_score}%
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    {claim.ai_confidence_score >= 80
                      ? "High confidence in analysis"
                      : claim.ai_confidence_score >= 50
                      ? "Medium confidence — review recommended"
                      : "Low confidence — manual review required"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Reasoning */}
          {dispute?.ai_reasoning && (
            <Card className="glass-card overflow-hidden">
              <CardHeader className="px-5 py-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  AI Reasoning
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {dispute.ai_reasoning}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Quick Info */}
          <Card className="glass-card overflow-hidden">
            <CardHeader className="px-5 py-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold">Claim Details</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-3">
              {[
                { label: "Claim ID", value: claim.id.substring(0, 8) + "..." },
                { label: "Retailer", value: claim.retailer_name },
                { label: "Amount", value: formatCurrency(claim.claim_amount) },
                { label: "Reason", value: claim.reason },
                { label: "Filed", value: formatDate(claim.created_at) },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <span className="text-xs font-medium text-foreground">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
