const User = require("../models/User");
const Notification = require("../models/Notification");
const {
   emitNotification,
   emitRemoveNotification,
} = require("../utils/emitNotificationEvent");


// ✅ UPDATE SETTINGS
const updateSettings = async (req, res) => {
   try {
      const user = await User.findById(req.user._id);

      if (!user) {
         return res.status(404).json({ success: false, message: "User not found" });
      }

      const { username, bio } = req.body;

      if (username) user.username = username;
      if (bio) user.bio = bio;

      if (req.file) {
         user.profileImage = {
            url: req.file.path,
            filename: req.file.filename,
         };
      }

      await user.save();

      res.json({ success: true, user });
   } catch (err) {
      res.status(500).json({ success: false, message: "Update failed" });
   }
};


// ✅ SEARCH USERS
const searchUsers = async (req, res) => {
   try {
      const q = req.query.q;

      const users = await User.find({
         username: { $regex: q, $options: "i" },
      }).select("username profileImage");

      res.json({ success: true, users });
   } catch (err) {
      res.status(500).json({ success: false });
   }
};


// ✅ FOLLOW / UNFOLLOW
const toggleFollow = async (req, res) => {
   try {
      const targetUserId = req.params.userId;
      const currentUserId = req.user._id;

      if (targetUserId === currentUserId.toString()) {
         return res.status(400).json({
            success: false,
            message: "You cannot follow yourself",
         });
      }

      const targetUser = await User.findById(targetUserId);
      const currentUser = await User.findById(currentUserId);

      if (!targetUser || !currentUser) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      const isFollowing = currentUser.following.includes(targetUserId);

      if (isFollowing) {
         currentUser.following.pull(targetUserId);
         targetUser.followers.pull(currentUserId);

         await currentUser.save();
         await targetUser.save();

         return res.json({ success: true, following: false });
      }

      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);

      await currentUser.save();
      await targetUser.save();

      return res.json({ success: true, following: true });

   } catch (err) {
      res.status(500).json({ success: false, message: "Follow failed" });
   }
};


module.exports = {
   updateSettings,
   searchUsers,
   toggleFollow,
};