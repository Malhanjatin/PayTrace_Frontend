import { redirect } from "next/navigation";

/**
 * The home page, "/". It shows nothing itself and sends every visitor to /login.
 * redirect() works by throwing, so no code after it would run.
 */
export default function Home() {
  redirect("/login");
}
