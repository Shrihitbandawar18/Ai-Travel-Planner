import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({ defaultValues: { name: user?.name, avatar: user?.avatar } });
  const passwordForm = useForm();

  const onSaveProfile = async (formData) => {
    setSavingProfile(true);
    try {
      const { data } = await authAPI.updateProfile(formData);
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (formData) => {
    setSavingPassword(true);
    try {
      await authAPI.changePassword(formData);
      toast.success("Password changed successfully");
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4">Profile Information</h2>
        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Full Name</label>
            <input {...profileForm.register("name")} className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Avatar URL</label>
            <input {...profileForm.register("avatar")} placeholder="https://..." className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Email</label>
            <input value={user?.email} disabled className="input-field opacity-60" />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4">Change Password</h2>
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Current Password</label>
            <input
              type="password"
              {...passwordForm.register("currentPassword", { required: true })}
              className="input-field"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">New Password</label>
            <input
              type="password"
              {...passwordForm.register("newPassword", { required: true, minLength: 6 })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={savingPassword} className="btn-primary">
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Profile;
