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

export default function DashboardPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalDeductions: 0,
    amountRecovered: 0,
    pendingClaims: 0,
    disputedClaims: 0,
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const { data, error } = await supabase
          .from("claims")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const claimsData = data || [];
        setClaims(claimsData);

        const totalDeductions = claimsData.reduce(
          (sum, c) => sum + parseFloat(c.claim_amount || 0),
          0
        );
        const amountRecovered = claimsData
          .filter((c) => c.status === "Disputed" || c.status === "Resolved")
          .reduce((sum, c) => sum + parseFloat(c.claim_amount || 0), 0);
        const pendingClaims = claimsData.filter(
          (c) => c.status === "Pending"
        ).length;
        const disputedClaims = claimsData.filter(
          (c) => c.status === "Disputed"
        ).length;

        setMetrics({ totalDeductions, amountRecovered, pendingClaims, disputedClaims });
      } catch (err) {
        console.error("Failed to fetch claims:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const metricCards = [
    {
      title: "Total Deductions",
      value: formatCurrency(metrics.totalDeductions),
      subtitle: `${claims.length} total claims`,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-red-custom">
          <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      accentColor: "rgba(239, 68, 68, 0.1)",
      borderColor: "rgba(239, 68, 68, 0.2)",
    },
    {
      title: "Amount Recovered",
      value: formatCurrency(metrics.amountRecovered),
      subtitle: "via disputes",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-emerald">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
        </svg>
      ),
      accentColor: "rgba(16, 185, 129, 0.1)",
      borderColor: "rgba(16, 185, 129, 0.2)",
    },
    {
      title: "Pending Review",
      value: metrics.pendingClaims,
      subtitle: "awaiting analysis",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-amber-custom">
          <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      accentColor: "rgba(245, 158, 11, 0.1)",
      borderColor: "rgba(245, 158, 11, 0.2)",
    },
    {
      title: "Active Disputes",
      value: metrics.disputedClaims,
      subtitle: "in progress",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-purple-custom">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
      accentColor: "rgba(139, 92, 246, 0.1)",
      borderColor: "rgba(139, 92, 246, 0.2)",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of deduction activity and AI analysis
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

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card, i) => (
          <Card
            key={card.title}
            className="glass-card glass-card-hover overflow-hidden animate-slide-up"
            style={{ animationDelay: `${i * 100}ms`, animationFillMode: "backwards" }}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                </div>
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: card.accentColor,
                    border: `1px solid ${card.borderColor}`,
                  }}
                >
                  {card.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Claims Table */}
      <Card className="glass-card overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Recent Claims</CardTitle>
            <Link
              href="/claims"
              className="text-xs text-emerald hover:text-emerald-light transition-colors font-medium"
            >
              View All →
            </Link>
          </div>
        </CardHeader>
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
          ) : claims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-3 opacity-40">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              </svg>
              <p className="font-medium">No claims yet</p>
              <p className="text-sm mt-1">Submit your first claim to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pl-6">
                    Retailer
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Order ID
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Reason
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Confidence
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pr-6">
                    Date
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {claims.slice(0, 10).map((claim) => (
                  <TableRow
                    key={claim.id}
                    className="border-border/30 hover:bg-accent/50 cursor-pointer transition-colors"
                    onClick={() => (window.location.href = `/claims/${claim.id}`)}
                  >
                    <TableCell className="font-medium pl-6">{claim.retailer_name}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {claim.order_id}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(claim.claim_amount)}
                    </TableCell>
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
                              className="h-full rounded-full transition-all"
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
                          <span className="text-xs text-muted-foreground">
                            {claim.ai_confidence_score}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm pr-6">
                      {formatDate(claim.created_at)}
                    </TableCell>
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
