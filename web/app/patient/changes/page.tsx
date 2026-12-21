import Changes from "@/components/patient/Changes";
import { getLang } from "@/lib/lang";
import { emailReady } from "@/lib/mailer";

export default async function PatientChanges() {
  return <Changes lang={await getLang()} emailOn={emailReady()} />;
}
