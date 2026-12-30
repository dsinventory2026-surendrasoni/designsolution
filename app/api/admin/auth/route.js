// app/api/admin/auth/route.js
// Login API - verifies credentials and sets JWT cookie

import { NextResponse } from "next/server";
import { createToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return NextResponse.json(
        { success: false, message: "Server configuration error" },
        { status: 500 }
      );
    }

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedAdminEmail = adminEmail.trim().toLowerCase();

    if (normalizedEmail !== normalizedAdminEmail || password !== adminPassword) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = createToken({ email: adminEmail.trim(), role: "admin" });

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    // Set httpOnly cookie (only mark Secure when request actually arrived over HTTPS)
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttps = forwardedProto
      ? forwardedProto.split(",")[0].trim() === "https"
      : request.nextUrl?.protocol === "https:";

    response.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  // Logout - clear cookie
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set("admin_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}
