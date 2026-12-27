import { redirect } from "next/navigation";

export default function DashboardAddProductRedirect() {
  redirect("/products/add");
}
