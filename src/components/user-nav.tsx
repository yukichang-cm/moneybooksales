"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

interface UserNavProps {
  displayName: string;
  email: string;
}

export function UserNav({ displayName, email }: UserNavProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-4">
      <div className="text-right">
        <p className="text-sm font-medium">{displayName}</p>
        <p className="text-xs text-muted-foreground">{email}</p>
      </div>
      <Button variant="outline" size="sm" onClick={handleLogout}>
        登出
      </Button>
    </div>
  );
}
