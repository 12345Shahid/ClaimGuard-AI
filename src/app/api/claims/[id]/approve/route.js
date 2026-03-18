import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request, { params }) {
  try {
    const { id } = await params;

    // Update the dispute draft to approved
    const { error: disputeError } = await supabase
      .from("dispute_drafts")
      .update({ is_approved: true })
      .eq("claim_id", id);

    if (disputeError) {
      console.error("Failed to approve dispute:", disputeError);
      return NextResponse.json(
        { error: "Failed to approve dispute" },
        { status: 500 }
      );
    }

    // Update the claim status to Disputed
    const { error: claimError } = await supabase
      .from("claims")
      .update({ status: "Disputed" })
      .eq("id", id);

    if (claimError) {
      console.error("Failed to update claim status:", claimError);
      return NextResponse.json(
        { error: "Failed to update claim status" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Dispute approved and sent" });
  } catch (err) {
    console.error("Approve error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
