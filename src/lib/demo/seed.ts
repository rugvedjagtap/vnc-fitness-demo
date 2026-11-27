import type { Attendance, DemoData, Enquiry, Member, PayMethod, Payment, Plan, Trainer } from "./types";
import { addDays, diffDays, todayStr } from "./utils";

// Small deterministic random generator so the sample data looks the same each reset.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAMES: [string, "Male" | "Female"][] = [
  ["Aarav Kulkarni", "Male"], ["Prisha Joshi", "Female"], ["Rohit Pawar", "Male"], ["Ananya Deshpande", "Female"],
  ["Kunal Jadhav", "Male"], ["Sakshi More", "Female"], ["Omkar Shinde", "Male"], ["Neha Gaikwad", "Female"],
  ["Tushar Patil", "Male"], ["Pooja Chavan", "Female"], ["Yash Thakur", "Male"], ["Shreya Bhosale", "Female"],
  ["Mayur Salunkhe", "Male"], ["Riya Kale", "Female"], ["Sahil Wagh", "Male"], ["Isha Kadam", "Female"],
  ["Harsh Sonawane", "Male"], ["Komal Nikam", "Female"], ["Vivek Gawande", "Male"], ["Trupti Raut", "Female"],
  ["Akash Bhalerao", "Male"], ["Mansi Ghule", "Female"], ["Nikhil Dhumal", "Male"], ["Rutuja Pagar", "Female"],
  ["Sagar Borse", "Male"], ["Kajal Mahale", "Female"],
];

const METHODS: PayMethod[] = ["cash", "upi", "upi", "cash", "card", "bank_transfer"];

export function buildSeed(): DemoData {
  const rnd = mulberry32(2026);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const between = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const today = todayStr();

  const plans: Plan[] = [
    { id: "plan-1m", name: "Monthly", durationDays: 30, price: 1500, description: "Sample plan: 1 month" },
    { id: "plan-3m", name: "Quarterly", durationDays: 90, price: 4000, description: "Sample plan: 3 months" },
    { id: "plan-6m", name: "Half-yearly", durationDays: 180, price: 7000, description: "Sample plan: 6 months" },
    { id: "plan-12m", name: "Annual", durationDays: 365, price: 12000, description: "Sample plan: 12 months" },
  ];

  const trainers: Trainer[] = [
    { id: "tr-1", name: "Rahul Sawant", phone: "9800000001", specialization: "Strength & conditioning", shift: "Morning" },
    { id: "tr-2", name: "Dipali Narkhede", phone: "9800000002", specialization: "Weight loss & cardio", shift: "Morning" },
    { id: "tr-3", name: "Sandeep Thorat", phone: "9800000003", specialization: "Functional training", shift: "Evening" },
  ];

  // Status mix: ~15 active, 5 expiring, 4 expired, 2 deactivated
  const members: Member[] = NAMES.map(([name, gender], i) => {
    const plan = pick(plans);
    let end: string;
    let active = true;
    if (i < 15) end = addDays(today, between(10, Math.min(plan.durationDays, 150)));
    else if (i < 20) end = addDays(today, between(0, 6));
    else if (i < 24) end = addDays(today, -between(3, 40));
    else {
      end = addDays(today, between(20, 60));
      active = false;
    }
    const start = addDays(end, -(plan.durationDays - 1));
    const first = name.split(" ")[0].toLowerCase();
    return {
      id: `m-${i + 1}`,
      name,
      phone: `98${String(between(10000000, 99999999))}`,
      email: `${first}${i + 1}@example.com`,
      gender,
      planId: plan.id,
      startDate: start,
      endDate: end,
      trainerId: rnd() < 0.7 ? pick(trainers).id : "",
      active,
      joinedOn: addDays(start, -between(0, 120)),
      referredBy: i > 3 && rnd() < 0.25 ? NAMES[between(0, 3)][0] : "",
      notes: "",
    };
  });

  // Payments: one for the current plan, plus earlier cycles within the last ~6 months
  const payments: Payment[] = [];
  let pid = 1;
  members.forEach((m, i) => {
    const plan = plans.find((p) => p.id === m.planId)!;
    const pendingNow = i === 3 || i === 17 || i === 21;
    payments.push({
      id: `p-${pid++}`,
      memberId: m.id,
      amount: plan.price,
      status: pendingNow ? "pending" : "paid",
      method: pick(METHODS),
      date: m.startDate > today ? today : m.startDate,
      note: pendingNow ? "Balance to be collected" : "Membership fee (sample)",
    });
    for (let k = 1; k <= 3; k++) {
      const d = addDays(m.startDate, -plan.durationDays * k);
      if (diffDays(today, d) > 180 || d < m.joinedOn) break;
      payments.push({
        id: `p-${pid++}`,
        memberId: m.id,
        amount: plan.price,
        status: "paid",
        method: pick(METHODS),
        date: d,
        note: "Earlier renewal (sample)",
      });
    }
  });

  // Attendance over the last 30 days for members whose membership covered that day
  const attendance: Attendance[] = [];
  let aid = 1;
  const hourNow = new Date().getHours();
  for (let back = 30; back >= 0; back--) {
    const date = addDays(today, -back);
    const dow = new Date(date + "T00:00:00").getDay();
    for (const m of members) {
      if (!m.active) continue;
      if (date < m.startDate || date > m.endDate) continue;
      let chance = dow === 0 ? 0.12 : 0.48;
      if (back === 0) chance = 0.35;
      if (rnd() > chance) continue;
      const maxHour = back === 0 ? Math.min(21, hourNow) : 21;
      if (maxHour < 6) continue;
      const h = between(6, maxHour);
      const min = between(0, 59);
      attendance.push({
        id: `a-${aid++}`,
        memberId: m.id,
        date,
        time: `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
        source: rnd() < 0.7 ? "qr" : "manual",
      });
    }
  }

  const enquiries: Enquiry[] = [
    { id: "e-1", name: "Gaurav Mhaske", phone: "9811111101", interest: "Monthly plan", message: "Asked about morning batch timings.", status: "new", followUpDate: "", createdAt: today, notes: "" },
    { id: "e-2", name: "Snehal Ahire", phone: "9811111102", interest: "Quarterly plan", message: "Wants to know about trainer support.", status: "new", followUpDate: "", createdAt: addDays(today, -1), notes: "" },
    { id: "e-3", name: "Pratik Lokhande", phone: "9811111103", interest: "Annual plan", message: "Visited the gym, will decide this week.", status: "follow_up", followUpDate: addDays(today, 2), createdAt: addDays(today, -4), notes: "Call after Sunday" },
    { id: "e-4", name: "Madhuri Sathe", phone: "9811111104", interest: "Monthly plan", message: "Enquired on Instagram.", status: "contacted", followUpDate: addDays(today, 1), createdAt: addDays(today, -3), notes: "Sent location on WhatsApp" },
    { id: "e-5", name: "Chinmay Dange", phone: "9811111105", interest: "Half-yearly plan", message: "Looking for a plan with a trainer.", status: "contacted", followUpDate: addDays(today, 4), createdAt: addDays(today, -6), notes: "" },
    { id: "e-6", name: "Rutika Bhagat", phone: "9811111106", interest: "Monthly plan", message: "Joined after the trial day.", status: "converted", followUpDate: "", createdAt: addDays(today, -9), notes: "" },
    { id: "e-7", name: "Devendra Jagtap", phone: "9811111107", interest: "Quarterly plan", message: "Not interested at present.", status: "closed", followUpDate: "", createdAt: addDays(today, -12), notes: "" },
  ];

  return { plans, members, payments, attendance, trainers, enquiries };
}
