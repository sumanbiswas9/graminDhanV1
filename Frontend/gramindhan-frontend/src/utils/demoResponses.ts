/**
 * GraminDhan AI — Demo Mode Responses
 * Simulates AI responses for hackathon demo recording.
 * These fire when the backend is unavailable.
 */

export type CardType =
  | 'bank_comparator'
  | 'maturity_calculator'
  | 'booking_flow'
  | 'fd_quiz'
  | 'senior_citizen'
  | 'dicgc_badge'
  | 'maturity_share'
  | 'tax_saver'
  | 'rbi_timing'
  | 'nominee_reminder'
  | 'whatsapp_share';

interface DemoResponse {
  text: string;
  intent?: string;
  cards?: CardType[];
  delay?: number; // ms between tokens for streaming simulation
}

// Keyword → response mapping
const DEMO_RESPONSES: Array<{ keywords: string[]; response: DemoResponse }> = [
  {
    keywords: ['fd kya', 'fd kya hai', 'fd kya hota', 'fixed deposit kya', 'fd matlab', 'fd meaning', 'what is fd', 'fd explain'],
    response: {
      text: `FD (Fixed Deposit) ek safe savings option hai jisme aap apna paisa ek fixed time ke liye bank mein rakhte ho aur guaranteed byaaj milta hai. 🌾

📌 **Key Benefits:**
• Paisa 100% safe — RBI/DICGC ki guarantee
• FD par byaaj savings account se kaafi zyada milta hai (6–9%)
• Aap 3 mahine se lekar 5 saal tak ke liye FD kara sakte ho

💡 *Maan lo aapne ₹50,000 ki FD kari at 8.5% for 1 year — to maturity par aapko ₹54,250 milenge. Yane ₹4,250 ka seedha faida!*

🌾 Yeh ₹4,250 lagbhag 2 bori chaawal ke barabar hai!

Kya aap apne liye ek calculator try karna chahenge?`,
      intent: 'fd_explainer',
      cards: ['maturity_calculator', 'dicgc_badge'],
    },
  },
  {
    keywords: ['kaun sa bank', 'kaunsa bank', 'best bank', 'kon sa bank', 'bank comparison', 'bank compare', 'which bank', 'bank sahi hai', 'bank sabse acha'],
    response: {
      text: `Bahut acha sawaal! Mai aapke liye padosi banks ki comparison kar raha hoon... 🔍

**Top Banks by FD Rate (12 months):**

🥇 **Suryoday SFB** — 8.5% p.a. *(Highest Rate)*
🥈 **Jana SFB** — 8.25% p.a.
🥉 **SBI** — 6.8% p.a. *(Most Trusted)*

📌 **Yaad rakhein:** Sabhi banks RBI/DICGC se insured hain — ₹5 lakh tak guaranteed!

👇 Neeche comparison card mein aap ek bank choose karke FD book kar sakte hain:`,
      intent: 'fd_comparison',
      cards: ['bank_comparator', 'dicgc_badge'],
    },
  },
  {
    keywords: ['calculator', 'calculate', 'kitna milega', 'kitne milenge', 'maturity', 'maturity amount', 'byaaj', 'interest kitna', 'paisa kitna'],
    response: {
      text: `Bilkul! Mai aapke liye FD calculator khol raha hoon 🧮

Aap slider move karke apni rashi, samay, aur agar 60+ ho toh 'Buzurg' toggle kariye — instantly maturity amount dikhega!

**Quick Example:**
• ₹50,000 at 8.5% for 12 months = **₹54,250** 🎯
• ₹1,00,000 at 8.5% for 24 months = **₹1,17,980** 🚀

Senior Citizens ko +0.50% extra milta hai!`,
      intent: 'fd_calculator',
      cards: ['maturity_calculator', 'senior_citizen'],
    },
  },
  {
    keywords: ['book', 'booking', 'karna chahta', 'fd karna', 'fd lagana', 'invest', 'lagana chahta', 'shuru karo', 'start fd'],
    response: {
      text: `Wah! FD karna ek bahut samjhadaari ka faisla hai! 🌱

Mai aapki FD booking shuru karta hoon — yeh bilkul simple 5-step process hai:

1️⃣ **Rashi** — Aap kitna lagana chahte ho
2️⃣ **Samay** — Kitne time ke liye
3️⃣ **Byaaj** — Kab chahiye (monthly/maturity)
4️⃣ **KYC** — Aadhaar + PAN verify
5️⃣ **Confirm** — Booking pakki!

👇 Neeche booking card start ho gaya hai:`,
      intent: 'fd_booking',
      cards: ['booking_flow'],
    },
  },
  {
    keywords: ['senior', 'buzurg', 'bada', '60 saal', 'senior citizen', 'old age', 'burhapa', 'aged'],
    response: {
      text: `Hamare buzurgo ke liye GraminDhan mein special features hain! 👴👵

✨ **Senior Citizen Benefits:**
• Sabhi banks par **+0.50% extra byaaj**
• Simple, baar baar bata-ne wali UI
• **Nirakshar Mode** — bade fonts aur voice-only interaction
• Tax saver FD pe special guidance

📊 **Example:**
₹1,00,000 at 9.0% (senior) vs 8.5% (regular) for 2 years:
• Senior milega: **₹1,19,666**
• Normal: **₹1,17,980**
• Extra faida: **₹1,686** 🎉`,
      intent: 'senior_citizen',
      cards: ['senior_citizen', 'maturity_calculator'],
    },
  },
  {
    keywords: ['tax', 'tax bachao', '80c', 'tax saver', 'income tax', 'tax saving', 'tds', 'tax deduction'],
    response: {
      text: `Tax Saver FD bahut kaam ki cheez hai! 💼

**Section 80C ke tahat FD se Tax Bachao:**
• ₹1.5 lakh tak ki FD par income tax mein choot
• Lock-in period: 5 saal
• Rate: 6.5%–7.5% p.a.

⚠️ **TDS Warning:** Agar aapne PAN nahi diya, toh bank **20% TDS** kaata hai. PAN do, toh sirf 10% (ya nil agar income limit ke neeche ho)!

📌 Tip: Tax Saver FD + Nominating family member = double protection!`,
      intent: 'tax_saver',
      cards: ['tax_saver', 'dicgc_badge'],
    },
  },
  {
    keywords: ['safe', 'surakshit', 'guarantee', 'security', 'kya safe hai', 'paise safe', 'dicgc', 'rbi', 'protected'],
    response: {
      text: `Bilkul safe hai! Sarkar ki guarantee hai aapke paise par 🛡️

**RBI/DICGC Protection:**
• Har bank mein ₹5 lakh tak 100% insured
• Bank band ho jaye toh bhi paisa milega — guarantee
• Yeh Government of India ka kanoon hai

**Small Finance Banks bhi equally safe hain** — Suryoday, Jana, Equitas — sabhi RBI-regulated

Agar aapke ₹5 lakh se zyada hai? Alag-alag banks mein rakhdo — har ek mein ₹5L insured rahega!`,
      intent: 'trust_safety',
      cards: ['dicgc_badge'],
    },
  },
  {
    keywords: ['voice', 'awaaz', 'bolke', 'speaking', 'mic', 'microphone', 'bolo'],
    response: {
      text: `GraminDhan mein Voice Feature available hai! 🎤

**Kaise Use Karein:**
1. Input box ke pas **mic (🎤) icon** par click karein
2. **Hindi, Bhojpuri, Bengali, Marathi** mein bolein
3. AI samjhega aur jawab dega!

**Voice-to-Text:** Web Speech API use karta hai (Chrome browser best hai)
**Text-to-Speech:** Jawab sun bhi sakte ho — speaker icon se

📱 Yeh feature rural users ke liye banaya gaya hai jo type karna mushkil lagta hai!`,
      intent: 'voice_feature',
      cards: [],
    },
  },
  {
    keywords: ['quiz', 'test', 'sahi', 'mujhe batao', 'kaun si', 'konsi fd', 'fd chahiye', 'recommend'],
    response: {
      text: `Bilkul! Mai aapke liye ek 3-question quiz karata hoon — isse aapke liye BEST FD option pata chalega! 🎯

Quiz mein yeh puchhunga:
1. Kya aapko paisa jaldi chahiye?
2. Aapki umar?
3. Kya tax bachat chahiye?

Sirf 30 seconds mein best recommendation! 👇`,
      intent: 'fd_quiz',
      cards: ['fd_quiz'],
    },
  },
  {
    keywords: ['whatsapp', 'share', 'family ko batao', 'send', 'bhejo', 'share karo'],
    response: {
      text: `GraminDhan se aap apni FD summary WhatsApp par share kar sakte ho! 📲

**Share Features:**
• Maturity summary ki ek sundar **image** banta hai
• Direct **WhatsApp par share** ho jaata hai
• Family ko ek tap se bhejo

Jab aapki FD book ho jaaye, sharing card automatically dikhega. Pehle FD book karein? 👇`,
      intent: 'whatsapp_share',
      cards: ['bank_comparator'],
    },
  },
];

const DEFAULT_RESPONSE: DemoResponse = {
  text: `Namaste! Main GraminDhan AI hoon — aapka personal FD advisor 🌾

Aap mujhse yeh pooch sakte ho:
• **"FD kya hota hai?"** — samjhaunga simple bhasha mein
• **"Kaunsa bank sahi hai?"** — top banks compare karunga  
• **"Kitna milega?"** — calculator se instantly dekhein
• **"FD karna chahta hoon"** — booking process start karein
• **"Safe hai?"** — security guarantee samjhaata hoon

Kya chahiye aapko? 😊`,
  intent: 'greeting',
  cards: [],
};

/**
 * Find the best matching demo response for a given user message.
 */
export function getDemoResponse(message: string): DemoResponse {
  const lower = message.toLowerCase().trim();

  for (const entry of DEMO_RESPONSES) {
    for (const keyword of entry.keywords) {
      if (lower.includes(keyword)) {
        return entry.response;
      }
    }
  }

  return DEFAULT_RESPONSE;
}

/**
 * Simulate token-by-token streaming of a response.
 * Calls onToken for each chunk, then onDone when finished.
 */
export async function streamDemoResponse(
  message: string,
  onToken: (token: string) => void,
  onIntent: (intent: string) => void,
  onCard: (card: CardType) => void,
  onDone: (fullText: string) => void,
  abortSignal?: AbortSignal
): Promise<void> {
  const response = getDemoResponse(message);

  // Emit intent early
  if (response.intent) {
    setTimeout(() => {
      if (!abortSignal?.aborted) onIntent(response.intent!);
    }, 200);
  }

  // Stream text token by token (word chunks)
  const words = response.text.split(' ');
  const delay = response.delay ?? 40; // ms per word

  for (let i = 0; i < words.length; i++) {
    if (abortSignal?.aborted) break;
    await sleep(delay);
    onToken(words[i] + (i < words.length - 1 ? ' ' : ''));
  }

  // Emit cards after text streaming
  if (response.cards) {
    for (const card of response.cards) {
      if (!abortSignal?.aborted) onCard(card);
      await sleep(150);
    }
  }

  if (!abortSignal?.aborted) {
    onDone(response.text);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
