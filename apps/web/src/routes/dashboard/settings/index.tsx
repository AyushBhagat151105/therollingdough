import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { motion } from "motion/react";
import { User, Lock, Key, Envelope } from "@phosphor-icons/react";

export const Route = createFileRoute("/dashboard/settings/")({
  component: SettingsPage,
});

// Personal Info Validation Schema
const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
});
type ProfileInput = z.infer<typeof profileSchema>;

// Password Validation Schema
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
type PasswordInput = z.infer<typeof passwordSchema>;

function SettingsPage() {
  const { data: session, isPending: isSessionLoading } = authClient.useSession();
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Profile Form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  // Set default values once session is loaded
  useEffect(() => {
    if (session?.user) {
      setProfileValue("name", session.user.name);
      setProfileValue("email", session.user.email);
    }
  }, [session, setProfileValue]);

  // Password Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Handle Profile Update
  const onProfileUpdate = async (data: ProfileInput) => {
    setIsUpdatingProfile(true);
    try {
      const response = await authClient.updateUser({
        name: data.name,
      });

      if (response?.error) {
        throw new Error(response.error.message || "Failed to update profile");
      }

      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Password Update
  const onPasswordUpdate = async (data: PasswordInput) => {
    setIsUpdatingPassword(true);
    try {
      const response = await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: true,
      });

      if (response?.error) {
        throw new Error(response.error.message || "Failed to change password");
      }

      toast.success("Password changed successfully!");
      resetPasswordForm();
    } catch (error: any) {
      toast.error(error.message || "Could not change password. Verify your current password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (isSessionLoading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-foreground-muted gap-3">
        <span className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        <span className="text-xs font-mono">Loading your account settings...</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Card */}
        <div className="bg-surface border border-white/8 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center text-accent">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Personal Information</h3>
              <p className="text-foreground-faint text-xs">Update your public profile details</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="space-y-4">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  {...registerProfile("name")}
                  className="w-full px-4 py-3 bg-surface-raised border border-white/8 rounded-xl text-foreground
                             focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
                />
              </div>
              {profileErrors.name && (
                <p className="text-red-400 text-xs mt-1">{profileErrors.name.message}</p>
              )}
            </div>

            {/* Email Input (Read-only / Disabled) */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
                <Envelope size={12} className="text-foreground-faint" />
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  disabled
                  {...registerProfile("email")}
                  className="w-full px-4 py-3 bg-surface-raised/40 border border-white/4 rounded-xl text-foreground-faint cursor-not-allowed outline-none"
                />
              </div>
              <p className="text-[10px] text-foreground-faint font-mono mt-1">
                Note: Email address modifications are disabled.
              </p>
            </div>

            {/* Submit Profile */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-accent text-background font-semibold rounded-xl
                           transition-all duration-150 ease-out hover:bg-accent-bright active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdatingProfile ? (
                  <>
                    <span className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Save Details"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-surface border border-white/8 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center text-accent">
              <Lock size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Security Settings</h3>
              <p className="text-foreground-faint text-xs">Update your credentials password</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit(onPasswordUpdate)} className="space-y-4">
            {/* Current Password */}
            <div className="space-y-1.5">
              <label htmlFor="currentPassword" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  id="currentPassword"
                  type="password"
                  placeholder="••••••••"
                  {...registerPassword("currentPassword")}
                  className="w-full px-4 py-3 bg-surface-raised border border-white/8 rounded-xl text-foreground
                             focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
                />
              </div>
              {passwordErrors.currentPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordErrors.currentPassword.message}</p>
              )}
            </div>

            {/* New Password */}
            <div className="space-y-1.5">
              <label htmlFor="newPassword" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
                <Key size={12} />
                New Password
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  type="password"
                  placeholder="Min 8 characters"
                  {...registerPassword("newPassword")}
                  className="w-full px-4 py-3 bg-surface-raised border border-white/8 rounded-xl text-foreground
                             focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
                />
              </div>
              {passwordErrors.newPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="confirmPassword" className="text-xs font-mono uppercase tracking-wider text-foreground-muted flex items-center gap-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  {...registerPassword("confirmPassword")}
                  className="w-full px-4 py-3 bg-surface-raised border border-white/8 rounded-xl text-foreground
                             focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all duration-150"
                />
              </div>
              {passwordErrors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit Password */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-accent text-background font-semibold rounded-xl
                           transition-all duration-150 ease-out hover:bg-accent-bright active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdatingPassword ? (
                  <>
                    <span className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Change Password"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
