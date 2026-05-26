import Navbar from "./Navbar";
import { Outlet, useNavigate } from "react-router-dom";
import VoiceControl from "../VoiceControl";

function MainLayout() {
   const navigate = useNavigate();

   const handleVoiceCommand = (command) => {
      const cleanCommand = command.toLowerCase().trim();

      console.log("VOICE:", cleanCommand);

      // =============================
      // ✅ SCROLL
      // =============================
      if (cleanCommand.includes("scroll")) {
         if (cleanCommand.includes("down"))
            window.scrollBy({ top: 600, behavior: "smooth" });

         if (cleanCommand.includes("up"))
            window.scrollBy({ top: -600, behavior: "smooth" });

         return;
      }


      // =============================
// 🔔 NOTIFICATIONS
// =============================
if (
   cleanCommand.includes("open notification") ||
   cleanCommand.includes("show notification") ||
   cleanCommand.includes("open notifications")
) {
   navigate("/notifications");
   return;
}

if (
   cleanCommand.includes("close notification") ||
   cleanCommand.includes("go back")
) {
   navigate(-1);
   return;
}

// =============================
// 💬 MESSAGES
// =============================
if (
   cleanCommand === "open chat" ||
   cleanCommand === "open messages"
) {
   navigate("/messages");
   return;
}




      // =============================
      // ✅ LIKE (VISIBLE POST)
      // =============================
      if (cleanCommand.includes("like")) {

         const posts = document.querySelectorAll(".feed-post");

         let closestPost = null;
         let minDistance = Infinity;

         posts.forEach((el) => {
            const rect = el.getBoundingClientRect();
            const distance = Math.abs(rect.top);

            if (distance < minDistance) {
               minDistance = distance;
               closestPost = el;
            }
         });

         if (!closestPost) return;

         const likeBtn = closestPost.querySelector(".bi-heart, .bi-heart-fill");

         if (likeBtn) {
            likeBtn.click();

            window.dispatchEvent(
               new CustomEvent("toast", {
                  detail: "❤️ Post liked"
               })
            );
         }

         return;
      }

 // =============================
// ✅ OPEN PROFILE (FINAL CLEAN)
// =============================
if (cleanCommand.includes("open profile") || cleanCommand.includes("go profile")) {

   sessionStorage.setItem("lastPage", window.location.pathname);

   // ✅ SAVE SCROLL
   sessionStorage.setItem("feedScroll", window.scrollY);

   const posts = document.querySelectorAll(".feed-post");

   let closest = null;
   let min = Infinity;

   posts.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const d = Math.abs(rect.top);

      if (d < min) {
         min = d;
         closest = el;
      }
   });

   if (!closest) return;

   const username = closest.getAttribute("data-username");

   if (username) {
      navigate(`/profile/${username}`);
   }

   return;
}
      // =============================
      // ✅ BACK
      // =============================
      if (cleanCommand === "back" || cleanCommand.includes("go back")) {
         const lastPage = sessionStorage.getItem("lastPage");

         if (lastPage) navigate(lastPage);
         else navigate("/");

         return;
      }

      // =============================
      // ✅ FOLLOW / UNFOLLOW
      // =============================
      if (cleanCommand.includes("follow")) {
         const buttons = document.querySelectorAll("button");

         let targetBtn = null;

         buttons.forEach((btn) => {
            const text = btn.innerText.toLowerCase().trim();

            if (text === "follow" || text === "unfollow") {
               targetBtn = btn;
            }
         });

         if (targetBtn) {
            targetBtn.click();

            window.dispatchEvent(
               new CustomEvent("toast", {
                  detail: targetBtn.innerText === "Follow"
                     ? "👤 Followed"
                     : "❌ Unfollowed"
               })
            );
         }

         return;
      }

      // =============================
      // 🔥 SEND TO FEED
      // =============================
      window.dispatchEvent(
         new CustomEvent("voice-command", { detail: cleanCommand })
      );
   };

   return (
      <>
         <VoiceControl onCommand={handleVoiceCommand} />
         <Navbar />
         <Outlet />
      </>
   );
}

export default MainLayout;