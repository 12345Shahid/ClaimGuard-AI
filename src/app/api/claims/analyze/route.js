import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { askGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { claimText } = await request.json();

    if (!claimText || !claimText.trim()) {
      return NextResponse.json(
        { error: "Claim text is required" },
        { status: 400 }
      );
    }

    // ── STEP 1: Extract claim details using Gemini ──
    const extractionPrompt = `You are an AI assistant for a CPG deduction management system. Extract the following fields from this retailer claim text. Return ONLY valid JSON, no markdown, no code blocks.

Claim Text:
"""
${claimText}
"""

Return this exact JSON format:
{
  "retailerName": "string",
  "orderId": "string",
  "claimAmount": number,
  "reason": "string (e.g. Shortage, Damaged, Late Delivery)"
}

If a field cannot be determined, use reasonable defaults. For claimAmount, return only the number without currency symbols.`;

    const extractionResponse = await askGemini(extractionPrompt);

    let extractedData;
    try {
      // Clean up any markdown formatting from the response
      const cleaned = extractionResponse
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      extractedData = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("Failed to parse Gemini extraction:", extractionResponse);
      return NextResponse.json(
        { error: "AI failed to parse the claim. Please ensure the claim text contains retailer name, order ID, claim amount, and reason." },
        { status: 422 }
      );
    }

    const { retailerName, orderId, claimAmount, reason } = extractedData;

    // ── STEP 2: Look up the matching shipping record ──
    const { data: shippingRecord, error: shippingError } = await supabase
      .from("shipping_records")
      .select("*")
      .eq("order_id", orderId)
      .single();

    let analysisResult;
    let confidenceScore;
    let disputeEmailText;

    if (shippingError || !shippingRecord) {
      // No shipping record found — can't verify
      confidenceScore = 30;
      analysisResult = `No shipping record found for order ${orderId}. Unable to verify the claim. Manual investigation is required.`;
      disputeEmailText = null;
    } else {
      // ── STEP 3: Ask Gemini to compare claim vs shipping record ──
      const analysisPrompt = `You are a senior disputes analyst AI for a CPG brand. Compare the retailer claim against our shipping record and determine if the claim is VALID or INVALID.

RETAILER CLAIM:
- Retailer: ${retailerName}
- Order ID: ${orderId}
- Claim Amount: $${claimAmount}
- Reason: ${reason}
- Full Claim Text: ${claimText}

OUR SHIPPING RECORD:
- Order ID: ${shippingRecord.order_id}
- Items Shipped: ${JSON.stringify(shippingRecord.items_shipped, null, 2)}
- Items Delivered: ${JSON.stringify(shippingRecord.items_delivered, null, 2)}
- Delivery Date: ${shippingRecord.delivery_date}
- Carrier: ${shippingRecord.carrier}
- Tracking Number: ${shippingRecord.tracking_number}
- Proof of Delivery: ${shippingRecord.proof_of_delivery_url}

Return ONLY valid JSON, no markdown, no code blocks. Use this exact format:
{
  "verdict": "INVALID" or "VALID",
  "confidenceScore": number between 0 and 100,
  "reasoning": "Detailed explanation of your analysis, referencing specific quantities and records",
  "disputeEmail": "If verdict is INVALID, write a professional, formal dispute letter addressed to the retailer. If VALID, set to null"
}

The dispute email should be formal and legal-style, referencing the proof of delivery, tracking number, and exact quantities shipped vs claimed. It should be addressed from the brand's Accounts Receivable department.`;

      const analysisResponse = await askGemini(analysisPrompt);

      try {
        const cleanedAnalysis = analysisResponse
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        const analysis = JSON.parse(cleanedAnalysis);

        confidenceScore = Math.min(100, Math.max(0, analysis.confidenceScore || 50));
        analysisResult = analysis.reasoning;
        disputeEmailText = analysis.disputeEmail;
      } catch (parseErr) {
        console.error("Failed to parse Gemini analysis:", analysisResponse);
        confidenceScore = 50;
        analysisResult = "AI analysis completed but response parsing failed. Raw analysis: " + analysisResponse.substring(0, 500);
        disputeEmailText = null;
      }
    }

    // ── STEP 4: Insert the claim into the database ──
    const claimStatus = disputeEmailText ? "Investigating" : "Pending";

    const { data: insertedClaim, error: claimInsertError } = await supabase
      .from("claims")
      .insert({
        retailer_name: retailerName,
        order_id: orderId,
        claim_amount: claimAmount,
        reason: reason,
        status: claimStatus,
        ai_confidence_score: confidenceScore,
        raw_claim_text: claimText,
      })
      .select()
      .single();

    if (claimInsertError) {
      console.error("Failed to insert claim:", claimInsertError);
      return NextResponse.json(
        { error: "Failed to save claim to database" },
        { status: 500 }
      );
    }

    // ── STEP 5: Insert dispute draft if available ──
    if (disputeEmailText) {
      const { error: disputeInsertError } = await supabase
        .from("dispute_drafts")
        .insert({
          claim_id: insertedClaim.id,
          generated_email_text: disputeEmailText,
          ai_reasoning: analysisResult,
          is_approved: false,
        });

      if (disputeInsertError) {
        console.error("Failed to insert dispute draft:", disputeInsertError);
      }
    }

    return NextResponse.json({
      claimId: insertedClaim.id,
      verdict: disputeEmailText ? "INVALID" : "NEEDS_REVIEW",
      confidenceScore,
      reasoning: analysisResult,
      hasDispute: !!disputeEmailText,
    });
  } catch (err) {
    console.error("Claim analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during claim analysis" },
      { status: 500 }
    );
  }
}
