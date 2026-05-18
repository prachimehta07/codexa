import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import useAuthStore from "../../store/authStore.js";

export default function Profile() {
  const setUser = useAuthStore((s) => s.setUser);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/users/me");
        setProfile(data);
      } catch (error) {
        console.error("Failed to load profile", error);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    setStatus("");
    try {
      const { data } = await api.put("/users/me", profile);
      setProfile(data);
      setUser(data);
      setStatus("Profile updated");
    } catch (error) {
      setStatus("Failed to update profile");
    }
  };

  if (!profile) return null;

  return (
    <Card>
      <h2 className="text-xl font-semibold">Profile</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          value={profile.name || ""}
          onChange={(event) => setProfile({ ...profile, name: event.target.value })}
        />
        <Input
          label="Email"
          value={profile.email || ""}
          onChange={(event) => setProfile({ ...profile, email: event.target.value })}
        />
      </div>
      <div className="mt-6 flex items-center gap-4">
        <Button onClick={handleSave}>Save changes</Button>
        {status && <p className="text-sm text-app-muted">{status}</p>}
      </div>
    </Card>
  );
}
