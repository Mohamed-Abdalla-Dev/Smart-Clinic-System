import { connection } from "next/server";
import { getTodayYMD } from "@/app/lib/slots";

export async function TodayDateResolver({
  children,
}: {
  children: (today: string) => React.ReactNode;
}) {
  await connection(); // Execution is guaranteed only at the time the request is submitted.
  const today = getTodayYMD();
  return <>{children(today)}</>;
}
