import { redirect } from "next/navigation";

/** `/` is handled in middleware; this is a safe fallback for the App Router. */
export default function Home() {
  redirect("/dashboard");
}
