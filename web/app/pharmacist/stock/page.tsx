import StockTool from "@/components/stock/StockTool";
import { getLang } from "@/lib/lang";

export const metadata = { title: "My stock · Supplyline" };

export default async function StockPage() {
  return <StockTool lang={await getLang()} />;
}
