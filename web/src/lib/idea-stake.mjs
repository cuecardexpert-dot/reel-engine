// Viewer-stake score (0–100) for an idea: how much an Indian viewer has at stake, from the idea's own text. The
// sheet's score rates nearly every idea 90+, so it can't rank them; rated reels showed what does: the viewer's own
// money (fuel, bill, EMI, recharge), names everyone uses, a fight between two of them, and one shocking number.
// Results-only, B2B / order-book and foreign stories with no Indian consumer angle rated lowest.
// Plain JS so both the app (web/src/lib/ideas.ts) and scripts (telegram-bot.mjs) use the same rules.
// Try it: node web/src/lib/idea-stake.mjs  (prints the top and bottom ideas)

const POCKET = [
  ['fuel', /\b(petrol|diesel|cng|lpg|fuel|pump)\b/i],
  ['bills', /\b(bill|bills|tariff|electricity|power cut|water)\b/i],
  ['loans', /\b(emi|loan|loans|home loan|repo|interest rate|credit card)\b/i],
  ['phone', /\b(recharge|mobile plan|data plan|telecom tariff|5g|smartphone)\b/i],
  ['jobs', /\b(salary|salaries|jobs?|layoffs?|hiring|wages?|gig workers?)\b/i],
  ['tax', /\b(gst|income tax|tax slab|tds|tax)\b/i],
  ['prices', /\b(price|prices|pricier|cheaper|costlier|inflation|mrp|discount)\b/i],
  ['savings', /\b(savings|fd|fixed deposit|sip|mutual funds?|pension|epf|ppf|insurance|premium|upi|deposit)\b/i],
  ['daily life', /\b(groceries|grocery|milk|food|delivery|ticket|tickets|fares?|rent|medicines?|school fees|fees|tomato|onion|rice|atta|biscuits?|cola|chai|tea)\b/i],
  ['you', /\b(you|your|aap|aapka|aapki|aapke|consumers?|customers?|households?|middle class|buyers?|passengers?|users?|commuters?)\b/i],
];
const BRANDS = /\b(jio|airtel|vi|vodafone idea|bsnl|zomato|swiggy|blinkit|zepto|flipkart|amazon|meesho|myntra|nykaa|paytm|phonepe|google pay|ola|uber|rapido|irctc|indian railways|indigo|air india|akasa|spicejet|maruti|tata|mahindra|hyundai|reliance|campa|amul|parle|britannia|haldiram|dmart|lenskart|boat|apple|iphone|samsung|netflix|hotstar|jiocinema|lic|sbi|hdfc|icici|indian oil|ioc|hpcl|bpcl|ather|ola electric|byju|unacademy|physicswallah|dream11|starbucks|mcdonald|dominos|ikea|zara|patanjali|dabur|hul|itc|nestle|maggi|bisleri|coca-cola|pepsi|asian paints|titan|tanishq)\b/i;
const RIVALRY = /\b(vs\.?|versus|rival|rivals|rivalry|war|battle|fight|takes on|against|beat|beats|overtakes?|undercut|price war|duopoly|monopoly)\b/i;
const SHOCK = /\b(crash|crashed|collapse|collapsed|doubled|halved|tripled|banned|ban|shut|shuts|loss|losses|lost|fraud|scam|raid|raided|bankrupt|default|wiped|record|first time|never before|plunge|plunged|soar|soared|jump|jumped)\b/i;
const NUMBER = /₹\s?[\d,.]+|\b\d[\d,.]*\s?(%|crore|lakh|cr|bn|billion|million|x)\b/i;
const QUESTION = /\?|\b(why|how|kyun|kaise|kya)\b/i;
const RESULTS = /\b(q[1-4]|quarter|quarterly|results|net profit|profit (rose|fell|jumped|up|down)|revenue (rose|fell|grew)|earnings|ebitda|margin)\b/i;
const B2B = /\b(order book|orders? worth|defence order|capex|psu order|tender|contract worth|nclt|ipo grey market|block deal|fii|dii|rights issue|ncd|bond issue)\b/i;
const INSTITUTIONAL = /\b(court|tribunal|circular|notification|ministry|cabinet|committee|policy|regulator|sebi|rbi|cci|trai)\b/i;
const INDIA = /\b(india|indian|indians|bharat|desi|mumbai|delhi|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|ahmedabad|gujarat|maharashtra|tamil nadu|kerala|karnataka|bihar|punjab|rajasthan)\b|₹|crore|lakh/i;
const FOREIGN = /\b(america|american|china|chinese|britain|europe|japan|korea|russia|germany|trump|wall street|nasdaq|dubai|pakistan|bangladesh)\b/i;
const FOREIGN_CAPS = /\b(US|USA|UK|EU)\b/; // case-sensitive, so "us" doesn't count

const text = (f, keys) => keys.map((k) => f?.[k] ?? '').join(' ');

/** @param {Record<string, any>} f idea.fields @returns {{score: number, reasons: string[]}} */
export function stakeScore(f) {
  const all = text(f, ['story', 'hook', 'mystery', 'why', 'angle', 'viral', 'companies', 'category']);
  const head = text(f, ['story', 'hook']);
  const reasons = [];
  let s = 35;
  const pocket = POCKET.filter(([, re]) => re.test(all)).map(([k]) => k);
  const money = pocket.filter((k) => k !== 'you');
  if (money.length) {
    s += Math.min(24, 10 + 6 * (money.length - 1));
    reasons.push(`+ your ${money.slice(0, 3).join(' / ')}`);
  }
  if (pocket.includes('you')) (s += 6), reasons.push('+ consumers named');
  const brand = BRANDS.exec(all);
  if (brand) (s += 10), reasons.push(`+ household name (${brand[0]})`);
  if (RIVALRY.test(all)) (s += 8), reasons.push('+ rivalry');
  if (NUMBER.test(head)) (s += 5), reasons.push('+ shock number');
  if (SHOCK.test(head)) (s += 6), reasons.push('+ big swing');
  if (QUESTION.test(text(f, ['hook', 'mystery']))) (s += 4), reasons.push('+ open question');
  if (RESULTS.test(head) && !money.length) (s -= 15), reasons.push('− results-only');
  if (B2B.test(all) && !money.length) (s -= 10), reasons.push('− B2B / market plumbing');
  if (INSTITUTIONAL.test(head) && !money.length && !brand) (s -= 8), reasons.push('− institutional, no consumer angle');
  if ((FOREIGN.test(head) || FOREIGN_CAPS.test(head)) && !INDIA.test(head)) (s -= 20), reasons.push('− foreign story, no Indian stake');
  return {score: Math.max(0, Math.min(100, Math.round(s))), reasons};
}

// CLI: rank the stored ideas so the rules can be eyeballed.
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('idea-stake.mjs')) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {fileURLToPath} = await import('node:url');
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../ideas');
  const rows = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter((i) => i.fields?.story).map((i) => ({...stakeScore(i.fields), story: i.fields.story.slice(0, 90)})).sort((a, b) => b.score - a.score);
  const show = (r) => console.log(`${String(r.score).padStart(3)}  ${r.story}\n     ${r.reasons.join(', ')}`);
  console.log(`${rows.length} ideas. Top 12:`);
  rows.slice(0, 12).forEach(show);
  console.log('\nBottom 12:');
  rows.slice(-12).forEach(show);
  const b = [0, 40, 55, 70, 85].map((lo, i, a) => `${lo}–${(a[i + 1] ?? 101) - 1}: ${rows.filter((r) => r.score >= lo && r.score < (a[i + 1] ?? 101)).length}`);
  console.log('\nSpread:', b.join(' · '));
}
