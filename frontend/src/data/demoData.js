// Rich evaluation-ready demo dataset for ConvoX.
// Loaded automatically when running without a live MongoDB backend.

export const DEMO_AUTH_USER = {
  _id: "demo_user_1",
  fullName: "Ishan Kumar",
  email: "ishan@convox.app",
  bio: "Product Engineer · Building real-time interfaces",
  friendCode: "CNVX-8492",
  profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop",
  createdAt: "2026-01-15T09:00:00.000Z",
};

const min = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();
const hr = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const day = (d, h = 14, m = 0) => {
  const dt = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
  dt.setHours(h, m, 0, 0);
  return dt.toISOString();
};

export const DEMO_USERS = [
  {
    _id: "demo_user_sarah",
    fullName: "Sarah Connor",
    email: "sarah.connor@convox.app",
    role: "Design Lead",
    friendCode: "CNVX-1042",
    presence: "online",
    lastSeenText: "Active now",
    profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_marcus",
    fullName: "Marcus Vance",
    email: "marcus.v@convox.app",
    role: "Staff Infrastructure Eng",
    friendCode: "CNVX-2281",
    presence: "online",
    lastSeenText: "Active now",
    profilePic: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_alex",
    fullName: "Alex Rivera",
    email: "alex.rivera@convox.app",
    role: "Frontend Architect",
    friendCode: "CNVX-3190",
    presence: "online",
    lastSeenText: "Active now",
    profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_elena",
    fullName: "Elena Rostova",
    email: "elena.r@convox.app",
    role: "Product Manager",
    friendCode: "CNVX-4821",
    presence: "online",
    lastSeenText: "Active now",
    profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_priya",
    fullName: "Priya Nair",
    email: "priya.nair@convox.app",
    role: "ML Systems",
    friendCode: "CNVX-5519",
    presence: "recent",
    lastSeenText: "Last seen 6m ago",
    profilePic: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_liam",
    fullName: "Liam Patel",
    email: "liam.patel@convox.app",
    role: "Realtime Media Eng",
    friendCode: "CNVX-6073",
    presence: "online",
    lastSeenText: "Active now",
    profilePic: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_chloe",
    fullName: "Chloe Bennett",
    email: "chloe.b@convox.app",
    role: "Brand Strategist",
    friendCode: "CNVX-7402",
    presence: "recent",
    lastSeenText: "Last seen 24m ago",
    profilePic: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_daniel",
    fullName: "Daniel Kim",
    email: "daniel.kim@convox.app",
    role: "Security & Auth",
    friendCode: "CNVX-8150",
    presence: "recent",
    lastSeenText: "Last seen 1h ago",
    profilePic: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_nora",
    fullName: "Nora Lindqvist",
    email: "nora.l@convox.app",
    role: "Design Systems",
    friendCode: "CNVX-9014",
    presence: "offline",
    lastSeenText: "Last seen yesterday",
    profilePic: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_user_omar",
    fullName: "Omar Hassan",
    email: "omar.h@convox.app",
    role: "Mobile Lead",
    friendCode: "CNVX-9641",
    presence: "offline",
    lastSeenText: "Last seen 2d ago",
    profilePic: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop",
  },
];

export const DEMO_ONLINE_USER_IDS = DEMO_USERS
  .filter((u) => u.presence === "online")
  .map((u) => u._id);

export const DEMO_PINNED_USER_IDS = ["demo_user_sarah", "demo_user_marcus"];

export const DEMO_UNREAD_COUNTS = {
  demo_user_marcus: 2,
  demo_user_alex: 3,
  demo_user_priya: 1,
};

const ME = DEMO_AUTH_USER._id;

export const DEMO_MESSAGES_BY_USER = {
  demo_user_sarah: [
    { _id: "s_1", senderId: "demo_user_sarah", receiverId: ME, text: "Morning Ishan! Did you get a chance to review the updated ConvoX design tokens?", createdAt: day(1, 10, 15), status: "seen" },
    { _id: "s_2", senderId: ME, receiverId: "demo_user_sarah", text: "Just pulled the latest branch. The obsidian palette looks super crisp.", createdAt: day(1, 10, 18), status: "seen", reactions: [{ userId: "demo_user_sarah", emoji: "❤️" }] },
    { _id: "s_3", senderId: ME, receiverId: "demo_user_sarah", text: "Also refined the hairline borders so light mode stays just as clean.", createdAt: day(1, 10, 19), status: "seen" },
    { _id: "s_4", senderId: "demo_user_sarah", receiverId: ME, text: "Love that. Wait till you see the monochrome doodle wallpaper over the dark surface 👀", createdAt: day(1, 10, 24), status: "seen" },
    { _id: "s_5", senderId: "demo_user_sarah", receiverId: ME, text: "Here's the spacing reference I used for the header and message bursts:", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop", createdAt: day(1, 10, 25), status: "seen", reactions: [{ userId: ME, emoji: "🔥" }] },
    { _id: "s_6", senderId: ME, receiverId: "demo_user_sarah", text: "That contrast balance is spot on. Grouping consecutive bubbles made a huge difference too.", createdAt: min(92), status: "seen", replyTo: { _id: "s_5", senderName: "Sarah Connor", text: "Here's the spacing reference I used for the header and message bursts:" } },
    { _id: "s_7", senderId: "demo_user_sarah", receiverId: ME, text: "Agreed! Message bursts feel effortless to scan now.", createdAt: min(85), status: "seen" },
    { _id: "s_8", senderId: "demo_user_sarah", receiverId: ME, text: "Quick question — are we keeping the 8 accent hues in Settings?", createdAt: min(84), status: "seen" },
    { _id: "s_9", senderId: ME, receiverId: "demo_user_sarah", text: "Yes! Blue, Violet, Emerald, Amber, Rose, Cyan, Pink, and Graphite.", createdAt: min(60), status: "seen" },
    { _id: "s_10", senderId: "demo_user_sarah", receiverId: ME, text: "Graphite + Pill bubbles in dark mode is my personal favorite ✨", createdAt: min(41), status: "seen", reactions: [{ userId: ME, emoji: "👍" }] },
    { _id: "s_11", senderId: ME, receiverId: "demo_user_sarah", text: "We're ready for the product walkthrough whenever you are.", createdAt: min(18), status: "seen" },
    { _id: "s_12", senderId: "demo_user_sarah", receiverId: ME, text: "Awesome — feel free to ring me on audio/video or drop any final tweaks here!", createdAt: min(4), status: "seen" },
  ],

  demo_user_marcus: [
    { _id: "m_1", senderId: "demo_user_marcus", receiverId: ME, text: "Socket.IO cluster metrics look solid after the reconnect fix.", createdAt: day(1, 16, 10), status: "seen" },
    { _id: "m_2", senderId: ME, receiverId: "demo_user_marcus", text: "Nice! Any duplicate listener issues left on rapid tab switching?", createdAt: day(1, 16, 14), status: "seen" },
    { _id: "m_3", senderId: "demo_user_marcus", receiverId: ME, text: "Zero. `removeAllListeners` before re-binding eliminated the race completely.", createdAt: day(1, 16, 17), status: "seen", reactions: [{ userId: ME, emoji: "🎉" }] },
    { _id: "m_4", senderId: ME, receiverId: "demo_user_marcus", text: "How about ICE candidate queuing when SDP arrives slightly late?", createdAt: day(1, 16, 22), status: "seen" },
    { _id: "m_5", senderId: "demo_user_marcus", receiverId: ME, text: "Buffered cleanly until `setRemoteDescription` resolves, then drained in order.", createdAt: day(1, 16, 25), status: "seen" },
    { _id: "m_6", senderId: ME, receiverId: "demo_user_marcus", text: "Perfect. Let's run a stress check before tagging v1.2.", createdAt: hr(5), status: "seen" },
    { _id: "m_7", senderId: "demo_user_marcus", receiverId: ME, text: "Already queued the load test for 200 concurrent signaling peers.", createdAt: hr(4), status: "seen" },
    { _id: "m_8", senderId: "demo_user_marcus", receiverId: ME, text: "Latency stayed under 38ms p95 across STUN negotiation 🚀", createdAt: hr(3), status: "seen", reactions: [{ userId: ME, emoji: "🔥" }] },
    { _id: "m_9", senderId: "demo_user_marcus", receiverId: ME, text: "Uploaded the benchmark snapshot for your deck:", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop", createdAt: min(35), status: "delivered" },
    { _id: "m_10", senderId: "demo_user_marcus", receiverId: ME, text: "Ping me when you open it so I can walk through the shard distribution.", createdAt: min(11), status: "delivered" },
  ],

  demo_user_alex: [
    { _id: "a_1", senderId: ME, receiverId: "demo_user_alex", text: "Hey Alex! Did you test the emoji reaction popover near the right viewport edge?", createdAt: day(1, 11, 5), status: "seen" },
    { _id: "a_2", senderId: "demo_user_alex", receiverId: ME, text: "Yep! Aligning sent-bubble popovers with `right-0` fixed the overflow.", createdAt: day(1, 11, 8), status: "seen" },
    { _id: "a_3", senderId: "demo_user_alex", receiverId: ME, text: "Also multi-line pill bubbles look way cleaner at `22px` radius vs `9999px`.", createdAt: day(1, 11, 9), status: "seen" },
    { _id: "a_4", senderId: ME, receiverId: "demo_user_alex", text: "Huge catch — paragraphs don't get clipped into ovals anymore.", createdAt: day(1, 11, 15), status: "seen" },
    { _id: "a_5", senderId: "demo_user_alex", receiverId: ME, text: "Are we adding message reply quotes and deletion today?", createdAt: hr(6), status: "seen" },
    { _id: "a_6", senderId: ME, receiverId: "demo_user_alex", text: "Yes, wiring up Reply, Copy, Delete, and image upload right now.", createdAt: hr(5), status: "seen" },
    { _id: "a_7", senderId: "demo_user_alex", receiverId: ME, text: "Sweet! Make sure switching chats keeps unsent state clean and never wipes local threads.", createdAt: min(50), status: "seen" },
    { _id: "a_8", senderId: "demo_user_alex", receiverId: ME, text: "Just pushed a small CSS fix for thin scrollbars in Safari too.", createdAt: min(19), status: "delivered" },
    { _id: "a_9", senderId: "demo_user_alex", receiverId: ME, text: "Check out the new empty-state glass card on desktop.", createdAt: min(18), status: "delivered" },
    { _id: "a_10", senderId: "demo_user_alex", receiverId: ME, text: "Let me know what you think! 🙌", createdAt: min(16), status: "delivered" },
  ],

  demo_user_elena: [
    { _id: "e_1", senderId: "demo_user_elena", receiverId: ME, text: "Hi Ishan! Product evaluation is scheduled for this afternoon.", createdAt: day(1, 13, 30), status: "seen" },
    { _id: "e_2", senderId: ME, receiverId: "demo_user_elena", text: "All set on our end — seeding realistic conversations and call logs now.", createdAt: day(1, 13, 34), status: "seen" },
    { _id: "e_3", senderId: "demo_user_elena", receiverId: ME, text: "Great call. Evaluators love testing real interactions immediately without creating accounts.", createdAt: day(1, 13, 36), status: "seen" },
    { _id: "e_4", senderId: ME, receiverId: "demo_user_elena", text: "Agreed. We're adding a subtle Demo Mode indicator so simulated flows are transparent.", createdAt: hr(7), status: "seen" },
    { _id: "e_5", senderId: "demo_user_elena", receiverId: ME, text: "Make sure they can test incoming calls, friend requests, and all 6 wallpapers cleanly.", createdAt: hr(6), status: "seen" },
    { _id: "e_6", senderId: ME, receiverId: "demo_user_elena", text: "Adding a 1-click 'Simulate Incoming Call' button right inside the Calls tab.", createdAt: hr(4), status: "seen", reactions: [{ userId: "demo_user_elena", emoji: "👍" }] },
    { _id: "e_7", senderId: "demo_user_elena", receiverId: ME, text: "That will make the WebRTC UI demo super smooth.", createdAt: hr(3), status: "seen" },
    { _id: "e_8", senderId: ME, receiverId: "demo_user_elena", text: "Will share the final checklist right after the Vitest suite runs.", createdAt: min(55), status: "seen" },
    { _id: "e_9", senderId: "demo_user_elena", receiverId: ME, text: "Sounds good — keep me posted!", createdAt: min(44), status: "seen" },
    { _id: "e_10", senderId: "demo_user_elena", receiverId: ME, text: "Also remember to highlight the friend code discovery workflow.", createdAt: min(38), status: "seen" },
  ],

  demo_user_priya: [
    { _id: "p_1", senderId: "demo_user_priya", receiverId: ME, text: "Hey! Have you experimented with smart reply suggestions yet?", createdAt: day(1, 15, 0), status: "seen" },
    { _id: "p_2", senderId: ME, receiverId: "demo_user_priya", text: "Keeping the composer super clean first, maybe optional chips later.", createdAt: day(1, 15, 5), status: "seen" },
    { _id: "p_3", senderId: "demo_user_priya", receiverId: ME, text: "Smart — restraint is what makes Linear-style UIs feel fast.", createdAt: day(1, 15, 7), status: "seen" },
    { _id: "p_4", senderId: ME, receiverId: "demo_user_priya", text: "Exactly. Zero visual clutter when reading long threads.", createdAt: hr(8), status: "seen" },
    { _id: "p_5", senderId: "demo_user_priya", receiverId: ME, text: "Did you see the benchmark chart Marcus posted earlier?", createdAt: hr(6), status: "seen" },
    { _id: "p_6", senderId: ME, receiverId: "demo_user_priya", text: "Yeah, 38ms p95 is impressive for multi-tab signaling.", createdAt: hr(5), status: "seen" },
    { _id: "p_7", senderId: "demo_user_priya", receiverId: ME, text: "We should pair on the notification sound preferences next week.", createdAt: hr(3), status: "seen" },
    { _id: "p_8", senderId: ME, receiverId: "demo_user_priya", text: "Count me in — Tuesday morning works?", createdAt: hr(2), status: "seen" },
    { _id: "p_9", senderId: "demo_user_priya", receiverId: ME, text: "Tuesday 10:30 AM works great! Let's sync after standup.", createdAt: min(29), status: "seen" },
    { _id: "p_10", senderId: "demo_user_priya", receiverId: ME, text: "Just sent over the notes for our audio codec comparison 📄", createdAt: min(7), status: "delivered" },
  ],

  demo_user_liam: [
    { _id: "l_1", senderId: "demo_user_liam", receiverId: ME, text: "Testing 720p30 VP9 constraints on Chromium today.", createdAt: day(2, 11, 20), status: "seen" },
    { _id: "l_2", senderId: ME, receiverId: "demo_user_liam", text: "How's echo cancellation holding up on built-in laptop mics?", createdAt: day(2, 11, 24), status: "seen" },
    { _id: "l_3", senderId: "demo_user_liam", text: "Much cleaner with `noiseSuppression` + `autoGainControl` enabled.", receiverId: ME, createdAt: day(2, 11, 28), status: "seen" },
    { _id: "l_4", senderId: ME, receiverId: "demo_user_liam", text: "Awesome. Did you test the PiP minimized call bubble too?", createdAt: day(1, 14, 0), status: "seen" },
    { _id: "l_5", senderId: "demo_user_liam", receiverId: ME, text: "Yes! Switching routes while minimized keeps the timer ticking accurately.", createdAt: day(1, 14, 6), status: "seen" },
    { _id: "l_6", senderId: ME, receiverId: "demo_user_liam", text: "Let's test a quick video call in a bit.", createdAt: hr(9), status: "seen" },
    { _id: "l_7", senderId: "demo_user_liam", receiverId: ME, text: "Ready whenever you hit the video button 📹", createdAt: hr(8), status: "seen", reactions: [{ userId: ME, emoji: "👍" }] },
    { _id: "l_8", senderId: ME, receiverId: "demo_user_liam", text: "Give me 15 mins to wrap up the sidebar polish.", createdAt: hr(7), status: "seen" },
    { _id: "l_9", senderId: "demo_user_liam", receiverId: ME, text: "No rush at all!", createdAt: hr(7), status: "seen" },
    { _id: "l_10", senderId: "demo_user_liam", receiverId: ME, text: "By the way, the new call history callback icons look clean.", createdAt: min(48), status: "seen" },
  ],

  demo_user_chloe: [
    { _id: "c_1", senderId: "demo_user_chloe", receiverId: ME, text: "ConvoX name feels so much punchier than SocketTalk!", createdAt: day(2, 17, 0), status: "seen" },
    { _id: "c_2", senderId: ME, receiverId: "demo_user_chloe", text: "Right? Short, memorable, and works great in the header.", createdAt: day(2, 17, 4), status: "seen" },
    { _id: "c_3", senderId: "demo_user_chloe", receiverId: ME, text: "Put together a moodboard for launch visuals:", image: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&auto=format&fit=crop", createdAt: day(1, 12, 10), status: "seen", reactions: [{ userId: ME, emoji: "❤️" }] },
    { _id: "c_4", senderId: ME, receiverId: "demo_user_chloe", text: "Ooh that minimal studio lighting matches Obsidian Dark perfectly.", createdAt: day(1, 12, 15), status: "seen" },
    { _id: "c_5", senderId: "demo_user_chloe", receiverId: ME, text: "Think we should highlight the custom wallpapers in the landing shots?", createdAt: day(1, 12, 18), status: "seen" },
    { _id: "c_6", senderId: ME, receiverId: "demo_user_chloe", text: "Definitely — Chat Doodle + Violet/Blue accents show off the polish.", createdAt: hr(10), status: "seen" },
    { _id: "c_7", senderId: "demo_user_chloe", receiverId: ME, text: "Sending the copy deck for the announcement thread shortly.", createdAt: hr(8), status: "seen" },
    { _id: "c_8", senderId: ME, receiverId: "demo_user_chloe", text: "Drop it right here whenever it's exported.", createdAt: hr(7), status: "seen" },
    { _id: "c_9", senderId: "demo_user_chloe", receiverId: ME, text: "Will do! Catch you after lunch ☕", createdAt: hr(2), status: "seen" },
    { _id: "c_10", senderId: ME, receiverId: "demo_user_chloe", text: "Enjoy!", createdAt: hr(1), status: "seen" },
  ],

  demo_user_daniel: [
    { _id: "d_1", senderId: "demo_user_daniel", receiverId: ME, text: "Audited the JWT cookie flags and CORS origin whitelist.", createdAt: day(2, 9, 30), status: "seen" },
    { _id: "d_2", senderId: ME, receiverId: "demo_user_daniel", text: "Anything we need to tighten before production deploy?", createdAt: day(2, 9, 35), status: "seen" },
    { _id: "d_3", senderId: "demo_user_daniel", receiverId: ME, text: "Added rate-limit checklist for `/api/friends/send-request` to our security notes.", createdAt: day(2, 9, 38), status: "seen" },
    { _id: "d_4", senderId: ME, receiverId: "demo_user_daniel", text: "Good thinking. Friend codes are 6-char uppercase hex right now.", createdAt: day(1, 18, 0), status: "seen" },
    { _id: "d_5", senderId: "demo_user_daniel", receiverId: ME, text: "Yep, and checking `friends.includes(receiverId)` before sending messages blocks spam cleanly.", createdAt: day(1, 18, 5), status: "seen" },
    { _id: "d_6", senderId: ME, receiverId: "demo_user_daniel", text: "Did you review the demo bypass guard too?", createdAt: hr(11), status: "seen" },
    { _id: "d_7", senderId: "demo_user_daniel", receiverId: ME, text: "Reviewed — backend auth middleware remains completely untouched.", createdAt: hr(10), status: "seen" },
    { _id: "d_8", senderId: ME, receiverId: "demo_user_daniel", text: "Clean separation between local demo state and API persistence.", createdAt: hr(9), status: "seen" },
    { _id: "d_9", senderId: "demo_user_daniel", receiverId: ME, text: "Exactly how it should be 🔒", createdAt: hr(3), status: "seen" },
    { _id: "d_10", senderId: ME, receiverId: "demo_user_daniel", text: "Thanks Daniel!", createdAt: hr(2), status: "seen" },
  ],

  demo_user_nora: [
    { _id: "n_1", senderId: "demo_user_nora", receiverId: ME, text: "Shared the updated icon stroke guidelines in Figma.", createdAt: day(3, 14, 15), status: "seen" },
    { _id: "n_2", senderId: ME, receiverId: "demo_user_nora", text: "Consistent 16px icons across header and sidebar made everything align.", createdAt: day(3, 14, 22), status: "seen" },
    { _id: "n_3", senderId: "demo_user_nora", receiverId: ME, text: "Notice the `tabular-nums` on timestamps and unread pills too?", createdAt: day(2, 12, 0), status: "seen" },
    { _id: "n_4", senderId: ME, receiverId: "demo_user_nora", text: "Yes! No jitter when call timers tick every second.", createdAt: day(2, 12, 5), status: "seen" },
    { _id: "n_5", senderId: "demo_user_nora", receiverId: ME, text: "That attention to detail really elevates the feel.", createdAt: day(1, 19, 10), status: "seen" },
    { _id: "n_6", senderId: ME, receiverId: "demo_user_nora", text: "Let me know if the light theme borders need another 2% contrast.", createdAt: day(1, 19, 14), status: "seen" },
    { _id: "n_7", senderId: "demo_user_nora", receiverId: ME, text: "Already checked `rgba(15, 23, 42, 0.08)` — feels balanced on Retina displays.", createdAt: day(1, 19, 18), status: "seen" },
    { _id: "n_8", senderId: ME, receiverId: "demo_user_nora", text: "Awesome, signing off for the evening!", createdAt: day(1, 19, 25), status: "seen" },
    { _id: "n_9", senderId: "demo_user_nora", receiverId: ME, text: "Talk tomorrow 👋", createdAt: day(1, 19, 26), status: "seen" },
    { _id: "n_10", senderId: ME, receiverId: "demo_user_nora", text: "See you tomorrow!", createdAt: day(1, 19, 28), status: "seen" },
  ],

  demo_user_omar: [
    { _id: "o_1", senderId: "demo_user_omar", receiverId: ME, text: "How's the responsive sidebar behaving on narrow viewports?", createdAt: day(3, 10, 0), status: "seen" },
    { _id: "o_2", senderId: ME, receiverId: "demo_user_omar", text: "Collapses cleanly to a 76px avatar rail under `md` breakpoint.", createdAt: day(3, 10, 4), status: "seen" },
    { _id: "o_3", senderId: "demo_user_omar", receiverId: ME, text: "Mobile unread badges look sharp tucked on the avatar corner.", createdAt: day(3, 10, 9), status: "seen" },
    { _id: "o_4", senderId: ME, receiverId: "demo_user_omar", text: "Checked the Settings grid on tablet as well — stacks smoothly.", createdAt: day(2, 15, 30), status: "seen" },
    { _id: "o_5", senderId: "demo_user_omar", receiverId: ME, text: "Nice! Are we syncing desktop & mobile theme preferences later?", createdAt: day(2, 15, 35), status: "seen" },
    { _id: "o_6", senderId: ME, receiverId: "demo_user_omar", text: "Stored in `localStorage` right now, easy to sync via user profile endpoint later.", createdAt: day(2, 15, 40), status: "seen" },
    { _id: "o_7", senderId: "demo_user_omar", receiverId: ME, text: "Keep it simple until we ship v1.2.", createdAt: day(2, 15, 45), status: "seen" },
    { _id: "o_8", senderId: ME, receiverId: "demo_user_omar", text: "Agreed 👍", createdAt: day(2, 15, 46), status: "seen" },
    { _id: "o_9", senderId: "demo_user_omar", receiverId: ME, text: "Ping me next week when we start the React Native wrapper.", createdAt: day(2, 15, 50), status: "seen" },
    { _id: "o_10", senderId: ME, receiverId: "demo_user_omar", text: "Will do!", createdAt: day(2, 15, 52), status: "seen" },
  ],
};

export const DEMO_REPLIES_POOL = [
  "Got it! That looks super clean 👍",
  "Nice — just saw it come through in real time ✨",
  "Makes total sense. Want to jump on a quick call to walk through it?",
  "Love how responsive this feels!",
  "Just reacted to that — let's ship it 🚀",
  "Awesome, I'll check the details and follow up shortly.",
];

export const DEMO_DISCOVERABLE_USERS = [
  {
    _id: "demo_disc_maya",
    fullName: "Maya Lin",
    email: "maya.lin@convox.app",
    role: "Motion Designer",
    friendCode: "MAYA24",
    profilePic: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_disc_ethan",
    fullName: "Ethan Brooks",
    email: "ethan.b@convox.app",
    role: "Full-Stack Engineer",
    friendCode: "ETHN88",
    profilePic: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_disc_zoe",
    fullName: "Zoe Martinez",
    email: "zoe.m@convox.app",
    role: "Developer Advocate",
    friendCode: "ZOE404",
    profilePic: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop",
  },
  {
    _id: "demo_disc_kai",
    fullName: "Kai Takahashi",
    email: "kai.t@convox.app",
    role: "Audio DSP Engineer",
    friendCode: "KAI712",
    profilePic: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=200&auto=format&fit=crop",
  },
];

export const DEMO_PENDING_REQUESTS = [
  {
    _id: "req_maya",
    status: "pending",
    senderId: DEMO_DISCOVERABLE_USERS[0],
  },
  {
    _id: "req_ethan",
    status: "pending",
    senderId: DEMO_DISCOVERABLE_USERS[1],
  },
];

export const DEMO_CALL_HISTORY = [
  {
    _id: "call_demo_1",
    callId: "call_demo_1",
    callerId: { _id: "demo_user_sarah", fullName: "Sarah Connor", profilePic: DEMO_USERS[0].profilePic },
    recipientId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    callType: "video",
    status: "missed",
    duration: 0,
    createdAt: min(22),
  },
  {
    _id: "call_demo_2",
    callId: "call_demo_2",
    callerId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    recipientId: { _id: "demo_user_marcus", fullName: "Marcus Vance", profilePic: DEMO_USERS[1].profilePic },
    callType: "audio",
    status: "completed",
    duration: 412,
    createdAt: hr(2),
  },
  {
    _id: "call_demo_3",
    callId: "call_demo_3",
    callerId: { _id: "demo_user_alex", fullName: "Alex Rivera", profilePic: DEMO_USERS[2].profilePic },
    recipientId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    callType: "audio",
    status: "missed",
    duration: 0,
    createdAt: hr(4),
  },
  {
    _id: "call_demo_4",
    callId: "call_demo_4",
    callerId: { _id: "demo_user_elena", fullName: "Elena Rostova", profilePic: DEMO_USERS[3].profilePic },
    recipientId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    callType: "video",
    status: "completed",
    duration: 945,
    createdAt: day(1, 16, 40),
  },
  {
    _id: "call_demo_5",
    callId: "call_demo_5",
    callerId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    recipientId: { _id: "demo_user_liam", fullName: "Liam Patel", profilePic: DEMO_USERS[5].profilePic },
    callType: "video",
    status: "rejected",
    duration: 0,
    createdAt: day(1, 11, 15),
  },
  {
    _id: "call_demo_6",
    callId: "call_demo_6",
    callerId: { _id: "demo_user_priya", fullName: "Priya Nair", profilePic: DEMO_USERS[4].profilePic },
    recipientId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    callType: "audio",
    status: "completed",
    duration: 184,
    createdAt: day(2, 19, 5),
  },
  {
    _id: "call_demo_7",
    callId: "call_demo_7",
    callerId: { _id: ME, fullName: DEMO_AUTH_USER.fullName, profilePic: DEMO_AUTH_USER.profilePic },
    recipientId: { _id: "demo_user_chloe", fullName: "Chloe Bennett", profilePic: DEMO_USERS[6].profilePic },
    callType: "audio",
    status: "completed",
    duration: 67,
    createdAt: day(3, 14, 20),
  },
];
