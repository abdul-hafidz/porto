import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { getProfile } from "@/lib/data/repo";

export default async function ProfilePage() {
  const profile = await getProfile();
  return (
    <div>
      <p className="mono-label text-ember">{"// profile"}</p>
      <h1 className="mb-6 mt-2 font-display text-3xl font-extrabold">Profile & Social Links</h1>
      <ProfileForm profile={profile} />
    </div>
  );
}
