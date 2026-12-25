import Editor from "../editor";
import { employees } from "../../data";
export default async function Page({ params }) {
  return <Editor row={await employees((await params).id)} />;
}
