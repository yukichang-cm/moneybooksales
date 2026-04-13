"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    displayName: "",
    department: "",
    requestedRole: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Validation
    if (form.password.length < 8) {
      setError("密碼至少 8 個字元");
      return;
    }
    if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError("密碼需包含大寫、小寫字母及數字");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("密碼不一致");
      return;
    }
    if (!form.department) {
      setError("請選擇部門");
      return;
    }
    if (!form.requestedRole) {
      setError("請選擇申請角色");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          display_name: form.displayName,
          department: form.department,
          requested_role: form.requestedRole,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <Card>
        <CardContent className="pt-6 text-center space-y-4">
          <div className="text-4xl">✉️</div>
          <h2 className="text-lg font-semibold">註冊成功</h2>
          <p className="text-sm text-muted-foreground">
            請先至信箱驗證 Email，驗證後帳號將進入審核階段。
            <br />
            管理員核准後即可登入使用。
          </p>
          <Link href="/login">
            <Button variant="outline" className="mt-4">返回登入</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">註冊帳號</CardTitle>
      </CardHeader>
      <form onSubmit={handleRegister}>
        <CardContent className="space-y-4">
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-md p-3">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="displayName">姓名</Label>
            <Input
              id="displayName"
              placeholder="你的名字"
              value={form.displayName}
              onChange={(e) => updateField("displayName", e.target.value)}
              required
              minLength={2}
              maxLength={20}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@company.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密碼</Label>
            <Input
              id="password"
              type="password"
              placeholder="至少 8 字元，含大小寫+數字"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">確認密碼</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>部門</Label>
            <Select onValueChange={(v) => updateField("department", String(v))}>
              <SelectTrigger>
                <SelectValue placeholder="選擇部門" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="editorial">編輯部</SelectItem>
                <SelectItem value="marketing">行銷部</SelectItem>
                <SelectItem value="operations">營運部</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>申請角色</Label>
            <Select onValueChange={(v) => updateField("requestedRole", String(v))}>
              <SelectTrigger>
                <SelectValue placeholder="選擇角色" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="editor">編輯</SelectItem>
                <SelectItem value="marketing">行銷</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "註冊中..." : "註冊"}
          </Button>
          <Link href="/login" className="text-sm text-muted-foreground hover:underline">
            已有帳號？返回登入
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
