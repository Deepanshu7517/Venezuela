import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col pb-12">
      <ProtectedRoute>
        <Header />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </ProtectedRoute>
    </div>
  );
}
