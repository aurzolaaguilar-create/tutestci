import { publicBank } from "@/lib/items.ts";
import { PRICE_LABEL } from "@/lib/config.ts";
import TestClient from "./TestClient";

export const metadata = { title: "Test de razonamiento" };

export default function TestPage() {
  return <TestClient items={publicBank()} priceLabel={PRICE_LABEL} />;
}
