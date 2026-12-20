import MyMeds from "@/components/patient/MyMeds";
import { getLang } from "@/lib/lang";

export default async function PatientHome() {
  return <MyMeds lang={await getLang()} />;
}
