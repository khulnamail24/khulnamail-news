"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import type { UserRole } from "@/models/User";

interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isSystemAdmin: boolean;
  createdAt?: string;
}

interface UserCounts {
  total: number;
  active: number;
  inactive: number;
}

interface UsersManagerPanelProps {
  currentUserId: string;
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

const ROLE_META: Record<
  UserRole,
  { label: string; labelEn: string; badgeClass: string }
> = {
  admin: {
    label: "অ্যাডমিনিস্ট্রেটর",
    labelEn: "Administrator",
    badgeClass: "bg-brand-red text-white",
  },
  editor: {
    label: "সম্পাদক (Editor)",
    labelEn: "Editor",
    badgeClass: "bg-brand-green text-white",
  },
  reporter: {
    label: "প্রতিবেদক (Reporter)",
    labelEn: "Reporter",
    badgeClass: "bg-[#2271b1] text-white",
  },
};

function generateStrongPassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!";
  const values = new Uint32Array(12);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(values);
  } else {
    for (let i = 0; i < values.length; i += 1) {
      values[i] = Math.floor(Math.random() * chars.length);
    }
  }
  return Array.from(values, (v) => chars[v % chars.length]).join("");
}

export default function UsersManagerPanel({
  currentUserId,
  onNotice,
  onUnauthorized,
}: UsersManagerPanelProps) {
  const { lang, t, fmtNum, fmtDate } = useAdminLang();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [counts, setCounts] = useState<UserCounts>({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add / Edit form state
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("reporter");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        users?: ManagedUser[];
        counts?: UserCounts;
        error?: string;
      };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t("Failed to load user list.", "ইউজারের তালিকা লোড করা যায়নি।")
        );
        return;
      }
      setUsers(data.users ?? []);
      if (data.counts) setCounts(data.counts);
    } catch {
      onNotice(
        "error",
        t("Lost connection to server.", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।")
      );
    } finally {
      setLoading(false);
    }
  }, [onNotice, onUnauthorized, t]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/users", { cache: "no-store" });
        if (!active) return;
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const data = (await res.json()) as {
          users?: ManagedUser[];
          counts?: UserCounts;
        };
        if (res.ok) {
          setUsers(data.users ?? []);
          if (data.counts) setCounts(data.counts);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [onUnauthorized]);

  function resetForm() {
    setEditingUser(null);
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setRole("reporter");
    setIsActive(true);
  }

  function startEdit(user: ManagedUser) {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setShowPassword(false);
    setRole(user.role);
    setIsActive(user.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    if (!name.trim()) {
      onNotice("error", t("Please enter the user's name.", "অনুগ্রহ করে ইউজারের নাম লিখুন।"));
      return;
    }

    if (!editingUser) {
      if (!email.trim()) {
        onNotice(
          "error",
          t("Please enter the user's email.", "অনুগ্রহ করে ইউজারের ইমেইল লিখুন।")
        );
        return;
      }
      if (password.length < 6) {
        onNotice(
          "error",
          t(
            "Password must be at least 6 characters.",
            "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
          )
        );
        return;
      }
    } else if (password && password.length < 6) {
      onNotice(
        "error",
        t(
          "New password must be at least 6 characters.",
          "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
        )
      );
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingUser
        ? `/api/users/${editingUser._id}`
        : "/api/users";
      const method = editingUser ? "PATCH" : "POST";

      const payload = editingUser
        ? {
            name: name.trim(),
            role,
            isActive,
            ...(password ? { password } : {}),
          }
        : {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            role,
            isActive,
          };

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error || t("Failed to save user.", "ইউজার সংরক্ষণ করা যায়নি।")
        );
        return;
      }

      onNotice(
        "success",
        editingUser
          ? t("User updated successfully!", "ইউজারের তথ্য সফলভাবে আপডেট হয়েছে!")
          : t(
              `User "${name.trim()}" created! They can now sign in with email & password.`,
              `নতুন ইউজার "${name.trim()}" সফলভাবে যুক্ত হয়েছে! এখন তিনি ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`
            )
      );
      resetForm();
      await loadUsers();
    } catch {
      onNotice(
        "error",
        t(
          "Could not connect to server.",
          "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
        )
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(user: ManagedUser) {
    setBusyId(user._id);
    try {
      const res = await fetch(`/api/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t(
              "Failed to change user status.",
              "ইউজারের অবস্থা পরিবর্তন করা যায়নি।"
            )
        );
        return;
      }
      onNotice(
        "success",
        !user.isActive
          ? t(`"${user.name}" has been reactivated.`, `"${user.name}"-কে পুনরায় সক্রিয় করা হয়েছে।`)
          : t(`"${user.name}" account has been disabled.`, `"${user.name}"-এর অ্যাকাউন্ট বন্ধ করা হয়েছে।`)
      );
      await loadUsers();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(user: ManagedUser) {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to delete "${user.name}" (${user.email})?`,
        `আপনি কি নিশ্চিতভাবে "${user.name}" (${user.email}) ইউজারটিকে মুছে ফেলতে চান?`
      )
    );
    if (!confirmed) return;

    setBusyId(user._id);
    try {
      const res = await fetch(`/api/users/${user._id}`, { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error || t("Failed to delete user.", "ইউজারটি মুছে ফেলা যায়নি।")
        );
        return;
      }
      if (editingUser?._id === user._id) resetForm();
      onNotice(
        "success",
        t(
          `"${user.name}" deleted successfully.`,
          `"${user.name}" ইউজারটি সফলভাবে মুছে ফেলা হয়েছে।`
        )
      );
      await loadUsers();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold text-[#1d2327]">
          {t("User Management", "ইউজার ব্যবস্থাপনা")}
        </h1>
        <p className="text-[13.5px] text-[#50575e]">
          {t(
            "Add new admins, editors, or reporters, reset passwords, or disable/delete accounts.",
            "নিউজরুমের জন্য নতুন অ্যাডমিন, সম্পাদক বা প্রতিবেদক যোগ করুন, পাসওয়ার্ড রিসেট করুন অথবা অ্যাকাউন্ট মুছে ফেলুন"
          )}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-[#c3c4c7] border-t-4 border-t-[#1d2327] bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Total Users", "মোট ইউজার")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-[#1d2327]">
            {fmtNum(counts.total)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-green bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Active", "সক্রিয়")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-green">
            {fmtNum(counts.active)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-red bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Disabled", "বন্ধ আছে")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-red">
            {fmtNum(counts.inactive)}
          </p>
        </div>
      </div>

      {/* Add / Edit User Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingUser
              ? t(
                  `Edit User: ${editingUser.name}`,
                  `ইউজার এডিট করুন: ${editingUser.name}`
                )
              : t("+ Add New User", "+ নতুন ইউজার যোগ করুন")}
          </h2>
          {editingUser && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[13px] font-semibold text-brand-red hover:underline"
            >
              {t("Cancel Edit", "এডিট বাতিল করুন")}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="user-name"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t("Full Name *", "পুরো নাম *")}
            </label>
            <input
              id="user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("e.g. Rafiqul Islam", "যেমন: মোঃ রফিকুল ইসলাম")}
              className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
            />
          </div>

          <div>
            <label
              htmlFor="user-email"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t("Email (Login Username) *", "ইমেইল (লগইন ইউজারনেম) *")}
            </label>
            <input
              id="user-email"
              type="email"
              disabled={Boolean(editingUser)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="reporter@khulnamail.com"
              className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="user-password"
                className="text-[13.5px] font-semibold text-[#1d2327]"
              >
                {editingUser
                  ? t(
                      "New Password (leave blank to keep current)",
                      "নতুন পাসওয়ার্ড (পরিবর্তন করতে চাইলে লিখুন)"
                    )
                  : t(
                      "Password * (min 6 characters)",
                      "পাসওয়ার্ড * (কমপক্ষে ৬ অক্ষর)"
                    )}
              </label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateStrongPassword());
                  setShowPassword(true);
                }}
                className="cursor-pointer text-[12px] font-semibold text-[#2271b1] hover:underline"
              >
                {t("Generate Password", "পাসওয়ার্ড তৈরি করুন")}
              </button>
            </div>
            <div className="relative">
              <input
                id="user-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  editingUser
                    ? t("Leave blank to keep unchanged", "খালি রাখলে আগেরটিই থাকবে")
                    : "••••••••"
                }
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 pr-16 text-[14.5px] outline-none focus:border-brand-green"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer px-1.5 py-0.5 text-[12px] font-semibold text-brand-green hover:text-brand-red"
              >
                {showPassword ? t("Hide", "লুকান") : t("Show", "দেখুন")}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="user-role"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Role", "রোল / দায়িত্ব")}
              </label>
              <select
                id="user-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="reporter">{t("Reporter", "প্রতিবেদক (Reporter)")}</option>
                <option value="editor">{t("Editor", "সম্পাদক (Editor)")}</option>
                <option value="admin">{t("Administrator", "অ্যাডমিনিস্ট্রেটর")}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="user-status"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Status", "অবস্থা")}
              </label>
              <select
                id="user-status"
                value={isActive ? "active" : "inactive"}
                onChange={(e) => setIsActive(e.target.value === "active")}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="active">{t("Active", "সক্রিয়")}</option>
                <option value="inactive">
                  {t("Disabled (Cannot login)", "বন্ধ (লগইন বন্ধ)")}
                </option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit()}
              className="cursor-pointer bg-brand-green px-5 py-2.5 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
            >
              {saving
                ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                : editingUser
                  ? t("Update User", "ইউজার আপডেট করুন")
                  : t("+ Add New User", "+ নতুন ইউজার যোগ করুন")}
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {t("All Users", "সব ইউজার")} ({fmtNum(users.length)})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#c3c4c7] bg-[#f6f7f7] text-[13px] text-[#50575e]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t("Name", "নাম")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Email", "ইমেইল")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Role", "রোল")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Status", "অবস্থা")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Created", "তারিখ")}</th>
                <th className="px-4 py-2.5 text-right font-semibold">
                  {t("Actions", "অ্যাকশন")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[#50575e]"
                  >
                    {t("Loading users...", "ইউজারের তালিকা লোড হচ্ছে...")}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[#50575e]"
                  >
                    {t("No users found.", "কোনো ইউজার পাওয়া যায়নি।")}
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const roleInfo = ROLE_META[user.role] ?? ROLE_META.reporter;
                  const isSelf = user._id === currentUserId;
                  const isBusy = busyId === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-[#f6f7f7]">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-green text-[13px] font-bold text-white">
                            {user.name.trim().charAt(0)}
                          </span>
                          <div>
                            <p className="font-bold text-[#1d2327]">
                              {user.name}
                            </p>
                            {isSelf && (
                              <span className="text-[11.5px] font-semibold text-brand-green">
                                {t("(You)", "(আপনি)")}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] text-[#3c434a]">
                        {user.email}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11.5px] font-bold ${roleInfo.badgeClass}`}
                        >
                          {lang === "en" ? roleInfo.labelEn : roleInfo.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11.5px] font-bold ${
                            user.isActive
                              ? "bg-emerald-100 text-brand-green-deep"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {user.isActive
                            ? t("Active", "সক্রিয়")
                            : t("Disabled", "বন্ধ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[13px] text-[#50575e]">
                        {user.isSystemAdmin
                          ? t("System", "সিস্টেম")
                          : fmtDate(user.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {user.isSystemAdmin ? (
                          <span className="bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-600">
                            {t("Protected (.env.local)", "সুরক্ষিত (.env.local)")}
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(user)}
                              className="cursor-pointer font-semibold text-brand-green hover:underline"
                            >
                              {t("Edit", "এডিট")}
                            </button>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleToggleActive(user)}
                                  className="cursor-pointer font-semibold text-amber-700 hover:underline disabled:opacity-50"
                                >
                                  {user.isActive
                                    ? t("Disable", "বন্ধ করুন")
                                    : t("Enable", "চালু করুন")}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDelete(user)}
                                  className="cursor-pointer font-semibold text-brand-red hover:underline disabled:opacity-50"
                                >
                                  {isBusy
                                    ? t("Deleting...", "মুছছে...")
                                    : t("Delete", "মুছুন")}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
