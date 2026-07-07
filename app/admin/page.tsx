import AdminLoginForm from "@/components/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <>
      <h1>Admin</h1>
      <p className="tagline">Sign in to review and approve delivery accounts.</p>
      <div className="card">
        <AdminLoginForm />
      </div>
    </>
  );
}
