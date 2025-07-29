
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    // Clear the session cookie
    cookies().set("session", "", { expires: new Date(0) });
    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (error) {
    console.error("Error clearing session cookie:", error);
    return NextResponse.json({ error: "Failed to log out" }, { status: 500 });
  }
}
