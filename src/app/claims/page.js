"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AllClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    async function fetchClaims() {
      try {
        const { data, error } = await supabase
          .from("claims")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setClaims(data || []);
      } catch (err) {
        console.error("Failed to fetch claims:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchClaims();
  }, []);

  const filteredClaims =
    filter === "All" ? claims : claims.filter((c) => c.status === filter);

  const filters = ["All", "Pending", "Investigating", "Disputed", "Resolved", "Valid"];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Claims</h1>
          <p className="text-muted-foreground mt-1">
            {claims.length} total claims across all statuses
          </p>
        </div>
        <Link
          href="/claims/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald hover:bg-emerald-light text-navy font-semibold text-sm rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-emerald/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Claim
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              filter === f
                ? "bg-emerald/15 text-emerald border border-emerald/30"
                : "bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent"
            }`}
          >
            {f}
            {f !== "All" && (
              <span className="ml-1.5 opacity-60">
                {claims.filter((c) => c.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Claims Table */}
      <Card className="glass-card overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex items-center gap-3 text-muted-foreground">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading claims...
              </div>
            </div>
          ) : filteredClaims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <p className="font-medium">No claims found</p>
              <p className="text-sm mt-1">
                {filter !== "All"
                  ? `No claims with status "${filter}"`
                  : "Submit your first claim to get started"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pl-6">Retailer</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order ID</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reason</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Confidence</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pr-6">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClaims.map((claim) => (
                  <TableRow
                    key={claim.id}
                    className="border-border/30 hover:bg-accent/50 cursor-pointer transition-colors"
                    onClick={() => (window.location.href = `/claims/${claim.id}`)}
                  >
                    <TableCell className="font-medium pl-6">{claim.retailer_name}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">{claim.order_id}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(claim.claim_amount)}</TableCell>
                    <TableCell className="text-muted-foreground">{claim.reason}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-semibold px-2.5 py-0.5 ${statusStyles[claim.status] || ""}`}
                      >
                        {claim.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {claim.ai_confidence_score ? (
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${claim.ai_confidence_score}%`,
                                backgroundColor:
                                  claim.ai_confidence_score >= 80
                                    ? "#10b981"
                                    : claim.ai_confidence_score >= 50
                                    ? "#f59e0b"
                                    : "#ef4444",
                              }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">{claim.ai_confidence_score}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm pr-6">{formatDate(claim.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
