import Changes from "@/components/patient/Changes";
import { getLang } from "@/lib/lang";

export default async function PatientChanges() {
  return <Changes lang={await getLang()} />;
}
