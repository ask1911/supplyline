import SearchMeds from "@/components/patient/SearchMeds";
import { getLang } from "@/lib/lang";

export default async function PatientSearch() {
  return <SearchMeds lang={await getLang()} />;
}
