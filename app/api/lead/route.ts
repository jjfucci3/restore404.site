import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}

export async function POST(request: Request) {
  try {
    // Lazy import to avoid initialization errors when env vars aren't set
    let supabaseAdmin;
    let sendLeadNotification;
    
    try {
      const supabaseModule = await import("@/lib/supabaseAdmin");
      supabaseAdmin = supabaseModule.supabaseAdmin;
    } catch (importError: any) {
      console.error("Failed to import Supabase client:", importError);
      const errorMessage = importError?.message || "Unknown error";
      if (errorMessage.includes("Missing SUPABASE")) {
        return NextResponse.json(
          { ok: false, error: "Server configuration error: Missing Supabase credentials" },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { ok: false, error: "Server configuration error: Failed to initialize Supabase" },
        { status: 500 }
      );
    }

    try {
      const emailModule = await import("@/lib/email");
      sendLeadNotification = emailModule.sendLeadNotification;
    } catch (importError: any) {
      console.error("Failed to import email client:", importError);
      const errorMessage = importError?.message || "Unknown error";
      if (errorMessage.includes("Missing")) {
        return NextResponse.json(
          { ok: false, error: "Server configuration error: Missing email service credentials" },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { ok: false, error: "Server configuration error: Failed to initialize email service" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { email } = body;

    // Validate email
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { ok: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedEmail.length === 0 || trimmedEmail.length > 255) {
      return NextResponse.json(
        { ok: false, error: "Invalid email length" },
        { status: 400 }
      );
    }

    // Basic email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json(
        { ok: false, error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Insert into Supabase
    const { data, error } = await supabaseAdmin
      .from("leads")
      .insert({ email: trimmedEmail })
      .select()
      .single();

    if (error) {
      // Check if it's a unique constraint violation (duplicate)
      if (error.code === "23505" || error.message.includes("duplicate")) {
        // Duplicate email - treat as success but don't send email
        return NextResponse.json({ ok: true });
      }

      // Other database error
      console.error("Database error:", error);
      return NextResponse.json(
        { ok: false, error: "Failed to save email" },
        { status: 500 }
      );
    }

    // New insert - send notification email
    if (data) {
      try {
        await sendLeadNotification(trimmedEmail);
        console.log("Notification email sent for:", trimmedEmail);
      } catch (emailError: any) {
        // Log but don't fail the request if email fails
        console.error("Failed to send notification email:", emailError);
        console.error("Email error details:", {
          message: emailError?.message,
          stack: emailError?.stack,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Request error:", error);
    
    // Provide more specific error messages
    const errorMessage = error?.message || "Unknown error";
    
    if (errorMessage.includes("Missing") || errorMessage.includes("environment variable")) {
      return NextResponse.json(
        { ok: false, error: "Server configuration error: Missing required environment variables" },
        { status: 500 }
      );
    }
    
    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { ok: false, error: "Invalid request body" },
        { status: 400 }
      );
    }
    
    // Generic fallback
    return NextResponse.json(
      { ok: false, error: "Internal server error", details: process.env.NODE_ENV === "development" ? errorMessage : undefined },
      { status: 500 }
    );
  }
}

