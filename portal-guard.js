/* SMART SCHOLAR — Supabase portal access guard.
   Loads before portal scripts. It is the single source of truth for portal access. */
(() => {
  const script = document.currentScript;
  const portal = script?.dataset?.portal || "admin";
  const loginPage = "indexi.html";
  document.documentElement.style.visibility = "hidden";

  const reveal = () => { document.documentElement.style.visibility = "visible"; };
  const go = page => { window.location.replace(page); };

  const adminRoles = new Set([
    "administrator", "head_teacher", "deputy_head_teacher",
    "director_of_studies", "bursar", "secretary", "librarian",
    "matron_patron", "non_teaching_staff"
  ]);

  async function checkAccess() {
    try {
      if (!window.supabaseClient) {
        throw new Error("Supabase client is missing. Check the Supabase library and supabase-config.js script order.");
      }

      const { data: sessionResult, error: sessionError } =
        await window.supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;

      const user = sessionResult?.session?.user;
      if (!user) { go(loginPage); return; }

      const { data: profile, error: profileError } = await window.supabaseClient
        .from("profiles")
        .select("id, role, active")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile || profile.active !== true || !profile.role || profile.role === "pending") {
        await window.supabaseClient.auth.signOut();
        go(loginPage);
        return;
      }

      const role = String(profile.role).toLowerCase();
      if (portal === "teacher") {
        if (role !== "teacher") {
          go(adminRoles.has(role) ? "main.html" : "indexi.html");
          return;
        }
      } else if (portal === "admin") {
        if (role === "teacher") { go("teacher.html"); return; }
        if (role === "parent") { go("parents.html"); return; }
        if (!adminRoles.has(role)) { go(loginPage); return; }
      } else if (portal === "parent" && role !== "parent") {
        go(role === "teacher" ? "teacher.html" : (adminRoles.has(role) ? "main.html" : loginPage));
        return;
      }

      reveal();
    } catch (error) {
      console.error("SMART SCHOLAR portal access check failed:", error);
      reveal();
      const showNotice = () => {
        if (!document.body) return;
        const notice = document.createElement("div");
        notice.style.cssText = "position:fixed;z-index:99999;top:12px;left:12px;right:12px;padding:12px 16px;background:#fff3cd;color:#664d03;border:1px solid #ffecb5;font:14px Arial,sans-serif;";
        notice.textContent = "SMART SCHOLAR could not verify your access. Open Console (F12) and check the Supabase error.";
        document.body.prepend(notice);
      };
      if (document.body) showNotice();
      else document.addEventListener("DOMContentLoaded", showNotice, { once: true });
    }
  }

  checkAccess();
})();
