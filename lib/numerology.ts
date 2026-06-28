export function reduceToSingle(n: number): number {
  if (n === 11 || n === 22 || n === 33) return n;
  if (n < 10) return n;
  return reduceToSingle(
    String(n)
      .split('')
      .reduce((a, d) => a + Number(d), 0)
  );
}

export function lifePathNumber(dob: string): number {
  const digits = dob.replace(/-/g, '').split('').map(Number);
  return reduceToSingle(digits.reduce((a, d) => a + d, 0));
}

export function expressionNumber(fullName: string): number {
  const pythagorean: Record<string, number> = {
    a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
    j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
    s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
  };
  const sum = fullName
    .toLowerCase()
    .split('')
    .reduce((a, c) => a + (pythagorean[c] ?? 0), 0);
  return reduceToSingle(sum);
}

export function soulUrgeNumber(fullName: string): number {
  const vowels = new Set(['a', 'e', 'i', 'o', 'u']);
  const pythagorean: Record<string, number> = {
    a: 1, e: 5, i: 9, o: 6, u: 3,
  };
  const sum = fullName
    .toLowerCase()
    .split('')
    .reduce((a, c) => a + (vowels.has(c) ? (pythagorean[c] ?? 0) : 0), 0);
  return reduceToSingle(sum);
}

export function personalDayNumber(dob: string, date: Date = new Date()): number {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  const personalYear = reduceToSingle(
    String(year).split('').reduce((a, d) => a + Number(d), 0) +
    Number(dob.split('-')[1]) +
    Number(dob.split('-')[2])
  );
  return reduceToSingle(personalYear + month + day);
}

const compatibilityScores: Record<string, number> = {
  '1-1': 72, '1-2': 65, '1-3': 88, '1-4': 60, '1-5': 80,
  '1-6': 70, '1-7': 55, '1-8': 78, '1-9': 68, '1-11': 74,
  '1-22': 69, '2-2': 85, '2-3': 70, '2-4': 82, '2-5': 60,
  '2-6': 90, '2-7': 65, '2-8': 58, '2-9': 75, '2-11': 88,
  '2-22': 78, '3-3': 80, '3-4': 55, '3-5': 88, '3-6': 75,
  '3-7': 70, '3-8': 65, '3-9': 85, '3-11': 82, '3-22': 70,
  '4-4': 78, '4-5': 55, '4-6': 88, '4-7': 62, '4-8': 90,
  '4-9': 65, '4-11': 60, '4-22': 85, '5-5': 72, '5-6': 65,
  '5-7': 88, '5-8': 70, '5-9': 80, '5-11': 75, '5-22': 68,
  '6-6': 85, '6-7': 70, '6-8': 75, '6-9': 90, '6-11': 80,
  '6-22': 85, '7-7': 68, '7-8': 62, '7-9': 88, '7-11': 92,
  '7-22': 80, '8-8': 78, '8-9': 70, '8-11': 65, '8-22': 88,
  '9-9': 82, '9-11': 80, '9-22': 78, '11-11': 88, '11-22': 85,
  '22-22': 90,
};

export function compatibilityScore(lp1: number, lp2: number): number {
  const key = [Math.min(lp1, lp2), Math.max(lp1, lp2)].join('-');
  return compatibilityScores[key] ?? 70;
}

export function compatibilityLabel(score: number): string {
  if (score >= 90) return 'Cosmic match';
  if (score >= 80) return 'Deeply aligned';
  if (score >= 70) return 'Good harmony';
  if (score >= 60) return 'Growth pairing';
  return 'Challenging but growth-filled';
}

export const lifePathMeanings: Record<number, { title: string; desc: string; traits: string[] }> = {
  1: { title: 'The leader', desc: 'Independent, ambitious, and driven. You forge your own path and inspire others through confidence and originality.', traits: ['Independent', 'Ambitious', 'Creative', 'Courageous'] },
  2: { title: 'The diplomat', desc: 'Sensitive, cooperative, and deeply empathetic. You bring harmony and balance to every relationship you touch.', traits: ['Empathetic', 'Cooperative', 'Intuitive', 'Peacemaker'] },
  3: { title: 'The creator', desc: 'Expressive, joyful, and full of creative energy. You uplift others through art, humor, and communication.', traits: ['Creative', 'Expressive', 'Joyful', 'Social'] },
  4: { title: 'The builder', desc: 'Disciplined, reliable, and hardworking. You create lasting foundations and are the pillar others lean on.', traits: ['Disciplined', 'Reliable', 'Practical', 'Trustworthy'] },
  5: { title: 'The free spirit', desc: 'Adventurous, dynamic, and freedom-loving. You thrive on change and bring excitement wherever you go.', traits: ['Adventurous', 'Curious', 'Adaptable', 'Magnetic'] },
  6: { title: 'The nurturer', desc: 'Caring, responsible, and family-oriented. You give love freely and create warmth in your community.', traits: ['Caring', 'Responsible', 'Loving', 'Protective'] },
  7: { title: 'The seeker', desc: 'Analytical, introspective, and spiritually deep. You seek truth and wisdom beyond the surface of things.', traits: ['Analytical', 'Spiritual', 'Introverted', 'Visionary'] },
  8: { title: 'The powerhouse', desc: 'Ambitious, authoritative, and built for success. You have natural executive ability and manifest abundance.', traits: ['Ambitious', 'Authoritative', 'Confident', 'Strategic'] },
  9: { title: 'The humanitarian', desc: 'Compassionate, wise, and globally minded. You are here to heal, serve, and leave the world better than you found it.', traits: ['Compassionate', 'Wise', 'Idealistic', 'Generous'] },
  11: { title: 'The intuitive', desc: 'A master number. You are highly sensitive, visionary, and spiritually attuned. You inspire others simply by being yourself.', traits: ['Intuitive', 'Inspirational', 'Sensitive', 'Visionary'] },
  22: { title: 'The master builder', desc: 'A master number. You combine vision with execution. You are capable of building things that last for generations.', traits: ['Visionary', 'Practical', 'Powerful', 'Disciplined'] },
  33: { title: 'The master teacher', desc: 'A master number. You embody unconditional love and wisdom. Your purpose is to uplift and enlighten humanity.', traits: ['Loving', 'Wise', 'Selfless', 'Inspiring'] },
};

const dailyInsights: Record<number, string[]> = {
  1: ["A day to take initiative. Start something you've been putting off.", "Your leadership energy is high. Speak up, people are listening.", "Focus on your goals with laser precision today. The universe supports bold moves.", "Watch for stubbornness today. Pushing your way through everything will cost you a relationship if you're not careful."],
  2: ["Lean into your intuition today. Quiet conversations will matter most.", "A good day for collaboration and heart-to-heart talks.", "Your sensitivity is your strength today. Let yourself feel and connect.", "You may feel overlooked or indecisive today. Don't mistake quiet for unimportant, speak up before resentment builds."],
  3: ["Creative energy is flowing. Express yourself through any medium.", "Share your ideas, today they'll land beautifully.", "Joy is your compass today. Follow what makes you light up.", "Today's energy is scattered. You may start three things and finish none. Pick one and follow through."],
  4: ["Focus on structure and systems today. The work you do now pays off later.", "A great day to organize, plan, and build solid foundations.", "Steady progress beats big leaps today. Trust the process.", "You might feel boxed in or overly rigid today. It's okay to bend the plan instead of forcing it."],
  5: ["Something unexpected brings a welcome change today.", "Say yes to spontaneity. New experiences are calling.", "Your curiosity will take you somewhere interesting today.", "Restlessness could tip into recklessness today. Think twice before you burn a bridge for the thrill of it."],
  6: ["Nurture the people you love today. Your care means more than you know.", "Home and family matters deserve your attention.", "Acts of service today will come back to you tenfold.", "You may overextend yourself for others today and end up resentful. It's fine to say no."],
  7: ["Go inward today. Reflection and solitude will recharge you.", "Research, reading, or meditation will reveal something important.", "Trust your inner knowing over outside noise today.", "Isolation could tip into avoidance today. Notice if you're hiding from a conversation you actually need to have."],
  8: ["Your ambitions are powered up. Take a concrete step toward a big goal.", "Financial or professional matters can move forward decisively.", "You're in manifestation mode. Think big and act accordingly.", "Watch for a controlling streak today. A win that costs you a relationship isn't really a win."],
  9: ["Let go of something that has served its purpose.", "Your compassion is needed today, offer it freely.", "A cycle is completing. Embrace the transition with grace.", "Endings can sting today even when they're right. Let yourself feel the loss instead of rushing past it."],
  11: ["Your intuition is heightened. Pay attention to signs and synchronicities.", "You're here to inspire today, even in small moments.", "Your sensitivity is a gift right now, not a burden.", "The heightened sensitivity today can tip into anxiety. Ground yourself before you spiral on a hunch."],
  22: ["Think long-term today. Your actions now are building your legacy.", "Combine your vision with practical steps, that's your superpower.", "Others are watching your lead. Build something that lasts.", "The weight of big plans can feel heavy today. It's fine to make slow progress instead of grand progress."],
  33: ["Lead with love in every interaction today.", "Your presence alone is healing. Show up fully.", "Wisdom and compassion flow easily today. Share them freely.", "Giving so much to everyone else today can leave you running on empty. Check in with what you actually need."],
};

export function getDailyInsight(personalDay: number): string {
  const insights = dailyInsights[personalDay] ?? dailyInsights[1];
  const idx = new Date().getDate() % insights.length;
  return insights[idx];
}

export const bestMatches: Record<number, number[]> = {
  1: [3, 5, 9], 2: [6, 8, 11], 3: [1, 5, 9], 4: [6, 8, 22],
  5: [1, 3, 7], 6: [2, 4, 9], 7: [5, 9, 11], 8: [2, 4, 22],
  9: [3, 6, 7], 11: [2, 7, 11], 22: [4, 8, 22], 33: [6, 9, 33],
};
