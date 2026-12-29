/* =====================================================================
   Sari private baatein SIRF is file mein hain. Ye file browser ko nahi jati.
   Text badalna ho to yahin badlein. Repo PRIVATE rakhein.
   ===================================================================== */
const OPEN_AT = Date.parse("2027-01-01T00:00:00+05:00");

const CONTENT = {
  names: ["Ashu", "Asiya"],
  nicknames: ["Ashu 🎀", "Asiya ✨", "Churail (cute wali) 😅", "Typing mein PHD 🫩", "Huhhh champion 😒"],
  start: "2026-10-17T00:00:00+05:00",
  clockNote: "17 October se. Yehi pehli baat cheet thi na? 👀",
  welcome: [
    "Assalam o Alaikum, Asiya! 🌸",
    "Happy New Year Ashu 🥳 Ye chhoti si web sirf apke liye hai.",
    "Pehle clock dekhen, phir Let's go dabayen 🫩"
  ],
  memories: [
    { id: "m1", title: "Huhhh! 😒", sub: "Hamara favourite jhagra", frames: [
      { img: "balloons", text: "Huhh..." },
      { img: "teddy", text: "Huhhh 😒 ... Huhhhh... Huhuhuhuh 😂" },
      { img: "bouquet", text: "Na koi jeeta, na koi haara. Bs ye Huhhh hamara ho gaya 🥹" } ] },
    { id: "m2", title: "Panoti wali 🏸", sub: "Badminton ka finale", frames: [
      { img: "clock", text: "Aap ne ek team ko dil se \"best of luck\" bola..." },
      { img: "fireworks", text: "Aur wo haar gaye 😭😂 Khud hi elaan kar diya: \"mein panoti hun\"" },
      { img: "teddy", text: "Koi ni. Is saal ka best of luck mere liye bachaa k rkhna... ya rehne hi den 🤧" } ] },
    { id: "m3", title: "Lori aur Bestana 🌙", sub: "Bestie + behna", frames: [
      { img: "tulips", text: "Guest aane wale thy aur aap so rhi thin 😂 Lori mangi to jawab: dudh ki katori 💃" },
      { img: "envelope", text: "Phir ek lafz yaad karwaya tha, ek ek letter aur dot k sath 🫩" },
      { img: "bouquet", text: "Bestana = bestie + behna. Aap ne star kr liya tha, bhoolna mana hai 🤍" } ] }
  ],
  questions: [
    "Is saal ki konsi baat cheet yaad kr k hansi aati hai? 😂",
    "Huhhh wali larai kon jeeta? Sach batana 😒",
    "Meri konsi aadat apko sabse zyada tang krti hai? 🙄",
    "2027 mein konsi nayi cheez seekhni hai? 👀",
    "New Year par Allah se kia mangen gi? 🤲",
    "Koi baat jo kehni ho? (optional) 🙂"
  ],
  chocolates: [
    { id: "c1", emoji: "🍫", name: "Milk", title: "Exams 📚", text: "4 Jan se exams hain na? Ghabrana ni, araam se dena. Best of luck... mera wala panoti ni hai 😌" },
    { id: "c2", emoji: "☕", name: "Dark", title: "Jab thak jao", text: "Har din \"I'm not tired\" bolna zaroori ni. Rest bhi kr lia kren 🤧" },
    { id: "c3", emoji: "🌰", name: "Hazelnut", title: "10 January 💻", text: "Website class yaad hai? Roz 1 ghanta. Homework ka bahana ni chalega 😌" },
    { id: "c4", emoji: "🧣", name: "Caramel", title: "Busy ho?", text: "Bs itna likh dena: \"busy hun, bad mein baat krte hain\". Kafi hai 🙂" },
    { id: "c5", emoji: "🤍", name: "White", title: "Acha, han jee", text: "Apka \"acha\" ab samajh aa gaya hai 😭 Rude wala ni, bas acha wala acha." },
    { id: "c6", emoji: "🍓", name: "Strawberry", title: "Gaane 🎧", text: "Kaavish, Murtaza, Samar, Anuv Jain, Aditya Rikhari... naam yaad kr liye hain 👀" },
    { id: "c7", emoji: "🌈", name: "Sprinkles", title: "Light mood", text: "2027 ka rule: kam serious, zyada fun 🥳" },
    { id: "c8", emoji: "✨", name: "Golden", title: "Dua", text: "Allah apko sehat, khushi aur kamyabi de. Ameen 🤍" }
  ],
  random: [
    "Breaking news: Ashu ne aaj phir \"Huhhh\" bola 😒",
    "Apka sharafat certificate abhi printing mein hai 😌",
    "Zyada khush mat ho, ye tareef free trial thi 🤭",
    "Official elaan: aj panoti ki chhutti hai 🏸",
    "Samsung wapas kren, chorrrr 😭"
  ],
  secret: "Pata tha dabayen gi 😂 Bs itna kehna tha ke aap se baat krna acha lagta hai, behna 🤍",
  letter: [
    "Asiya, naya saal mubarak ho 🥳",
    "17 October se ab tak boht si baatein huin. Kuch serious, aur kuch bilkul fazool wali... aur sach kahun to fazool wali sb se achi thin 😂",
    "Thank you un baton, us hansi aur us waqt k liye.",
    "Is saal koshish rahegi k baatein halki rhein, hansi zyada ho, aur aap ko kabhi 100 bar soch kr bolna na pare.",
    "Allah apko khoob kamyab kre, apki duayen qubool kre aur apko hmesha khush rkhe. Ameen.",
    "Ab zyada emotional ni hona 🫩 Huhhh!"
  ],
  sign: "Ouzaif"
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const env = (k) => (globalThis.Netlify?.env.get(k)) ?? process.env[k];
  if (req.method === "GET") return json({ now: Date.now(), openAt: OPEN_AT });
  if (req.method !== "POST") return json({}, 405);

  let body = {};
  try { body = (await req.json()) || {}; } catch {}

  /* Preview: sirf aap ke liye. Netlify mein PREVIEW_KEY set karein. */
  const key = env("PREVIEW_KEY");
  const preview = Boolean(key) && body.preview === key;
  if (!preview && Date.now() < OPEN_AT) return json({ error: "early" }, 423);

  const password = (env("SITE_PASSWORD") || "bestana.hmm").toLowerCase();
  if (String(body.password || "").trim().toLowerCase() !== password) {
    await new Promise((r) => setTimeout(r, 900));
    return json({ error: "password" }, 401);
  }
  return json(CONTENT);
};

export const config = { path: "/api/open" };
