import { NextResponse } from "next/server";

// Handle GET requests
export async function GET() {
  return NextResponse.json({
    success: true,
    message: "InvestFlow API is working successfully!",
    version: "1.0.0",
  });
}