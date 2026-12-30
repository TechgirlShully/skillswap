
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Camera, UserRound, MapPin, Save } from "lucide-react";

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    bio: "",
    avatar_url: "",
    city: "",
    state: "",
    country: "Nigeria",
  });

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const [profileResult, locationResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, username, bio, avatar_url")
          .eq("id", user.id)
          .single(),

        supabase
          .from("user_locations")
          .select("city, state, country")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (profileResult.error) {
        setMessage(profileResult.error.message);
      } else {
        setForm({
          full_name: profileResult.data.full_name || "",
          username: profileResult.data.username || "",
          bio: profileResult.data.bio || "",
          avatar_url: profileResult.data.avatar_url || "",
          city: locationResult.data?.city || "",
          state: locationResult.data?.state || "",
          country: locationResult.data?.country || "Nigeria",
        });
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please upload a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Your image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("");

    const filePath = `${userId}/${crypto.randomUUID()}.${file.name.split(".").pop()}`;

    const { error } = await supabase.storage
      .from("skillswap-profile-images")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      setMessage(error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("skillswap-profile-images")
      .getPublicUrl(filePath);

    setForm((previous) => ({
      ...previous,
      avatar_url: data.publicUrl,
    }));

    setUploading(false);
    setMessage("Photo uploaded. Save your profile to apply it.");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name.trim(),
        username: form.username.trim() || null,
        bio: form.bio.trim(),
        avatar_url: form.avatar_url || null,
      })
      .eq("id", userId);

    if (profileError) {
      setMessage(profileError.message);
      setSaving(false);
      return;
    }

    const { error: locationError } = await supabase
      .from("user_locations")
      .upsert(
        {
          user_id: userId,
          city: form.city.trim() || null,
          state: form.state.trim() || null,
          country: form.country.trim() || null,
        },
        { onConflict: "user_id" }
      );

    if (locationError) {
      setMessage(
        "Your profile was saved, but your location could not be saved: " +
          locationError.message
      );
    } else {
      setMessage("Your profile has been updated successfully!");
    }

    setSaving(false);
  }

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>;
  }

  return (
    <main className="profile-page">
      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Tell the SkillSwap community a little about yourself.</p>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        <section className="profile-card">
          <div className="profile-section-heading">
            <UserRound size={20} />
            <div>
              <h2>Personal information</h2>
              <p>Make a great first impression.</p>
            </div>
          </div>

          <div className="profile-photo-area">
            <div className="profile-avatar">
              {form.avatar_url ? (
                <img src={form.avatar_url} alt="Your profile" />
              ) : (
                <UserRound size={42} />
              )}
            </div>

            <div>
              <label className="profile-upload-button">
                <Camera size={17} />
                {uploading ? "Uploading..." : "Upload photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  hidden
                />
              </label>
              <p>JPG, PNG or WebP. Maximum 5 MB.</p>
            </div>
          </div>

          <div className="profile-fields">
            <label>
              Full name
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Your full name"
                required
              />
            </label>

            <label>
              Username
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Choose a username"
              />
            </label>

            <label className="profile-full-width">
              About me
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="What do you do? What skills or services do you offer?"
                rows={5}
                maxLength={500}
              />
              <span className="profile-character-count">
                {form.bio.length}/500 characters
              </span>
            </label>
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-section-heading">
            <MapPin size={20} />
            <div>
              <h2>Location</h2>
              <p>Help people discover services around you.</p>
            </div>
          </div>

          <div className="profile-fields">
            <label>
              City
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Ikeja"
              />
            </label>

            <label>
              State
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="e.g. Lagos"
              />
            </label>

            <label className="profile-full-width">
              Country
              <input
                name="country"
                value={form.country}
                onChange={handleChange}
                placeholder="Your country"
              />
            </label>
          </div>
        </section>

        {message && (
          <p className="profile-message" role="status">
            {message}
          </p>
        )}

        <div className="profile-save-area">
          <button type="submit" className="profile-save-button" disabled={saving}>
            <Save size={18} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </main>
  );
}
