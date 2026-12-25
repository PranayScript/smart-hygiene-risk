import "./style.css";
import Link from "next/link";
export const metadata = { title: "Roster | Next.js" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Link href="/employees">Employee dashboard</Link>
        <p>Day 07 · Next.js and Express</p>
        {children}
      </body>
    </html>
  );
}
