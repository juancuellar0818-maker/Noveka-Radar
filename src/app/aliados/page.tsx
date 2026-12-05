import { NovekaCrmApp } from "@/components/NovekaCrmApp";

export default function AliadosPage() {
  return <NovekaCrmApp requireAuthRedirect="/aliados/login" showAlliesBar />;
}
