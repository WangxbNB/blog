"use client";

import { FormEvent, useState } from "react";

type Props = {
  onSuccess: () => void;
};

export function AdminLogin({ onSuccess }: Props) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "登录失败");
      setLoading(false);
      return;
    }

    onSuccess();
  }

  return (
    <form onSubmit={onSubmit} className="panel max-w-md space-y-4 p-5">
      <h2 className="text-xl font-semibold">后台登录</h2>
      <p className="text-sm text-zinc-600">请输入管理员密码（环境变量 `ADMIN_PASSWORD`）</p>
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="w-full rounded-lg border border-zinc-300 px-3 py-2"
        placeholder="管理员密码"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white"
      >
        {loading ? "登录中..." : "登录"}
      </button>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </form>
  );
}
