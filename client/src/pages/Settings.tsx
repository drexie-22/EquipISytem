import { Layout } from "@/components/Layout";
import { useTheme } from "@/hooks/use-theme";
import { Sun, Moon, Monitor } from "lucide-react";

export default function Settings() {
  const { theme, setLight, setDark } = useTheme();

  return (
    <Layout title="Settings">
      <div className="max-w-2xl space-y-8">

        {/* Appearance */}
        <div className="bg-card rounded-2xl border shadow-sm p-6">
          <h2 className="text-lg font-bold mb-1">Appearance</h2>
          <p className="text-sm text-muted-foreground mb-6">Customize how the interface looks.</p>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-3">Theme</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={setLight}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    theme === "light"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                    <Sun className="w-5 h-5 text-amber-500" />
                  </div>
                  <span className="text-sm font-medium">Light</span>
                  {theme === "light" && (
                    <span className="text-xs text-primary font-medium">Active</span>
                  )}
                </button>

                <button
                  onClick={setDark}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    theme === "dark"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                    <Moon className="w-5 h-5 text-slate-200" />
                  </div>
                  <span className="text-sm font-medium">Dark</span>
                  {theme === "dark" && (
                    <span className="text-xs text-primary font-medium">Active</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="bg-card rounded-2xl border shadow-sm p-6">
          <h2 className="text-lg font-bold mb-1">System Information</h2>
          <p className="text-sm text-muted-foreground mb-4">About this application.</p>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Application</span>
              <span className="font-medium">Equipment Inventory System</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Database</span>
              <span className="font-medium">SQLite (Prisma)</span>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
