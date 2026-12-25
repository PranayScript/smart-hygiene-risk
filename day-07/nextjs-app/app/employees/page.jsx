import { employees } from "../data";
import Directory from "./directory";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Directory rows={await employees()} />;
}
