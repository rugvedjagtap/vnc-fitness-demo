// Types for the LOCAL DEMO only. Nothing here talks to Supabase.
export type Plan = {
  id: string;
  name: string;
  durationDays: number;
  price: number; // SAMPLE price, editable
  description: string;
};

export type Member = {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: "Male" | "Female" | "Other";
  planId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  trainerId: string; // "" = unassigned
  active: boolean; // false = deactivated by staff
  joinedOn: string;
  referredBy: string; // free text or member name
  notes: string;
};

export type PayStatus = "paid" | "pending";
export type PayMethod = "cash" | "upi" | "card" | "bank_transfer";

export type Payment = {
  id: string;
  memberId: string;
  amount: number;
  status: PayStatus;
  method: PayMethod;
  date: string;
  note: string;
};

export type Attendance = {
  id: string;
  memberId: string;
  date: string;
  time: string; // HH:MM
  source: "qr" | "manual";
};

export type Trainer = {
  id: string;
  name: string;
  phone: string;
  specialization: string;
  shift: string;
};

export type EnquiryStatus = "new" | "contacted" | "follow_up" | "converted" | "closed";

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  interest: string;
  message: string;
  status: EnquiryStatus;
  followUpDate: string; // "" if none
  createdAt: string;
  notes: string;
};

export type DemoData = {
  plans: Plan[];
  members: Member[];
  payments: Payment[];
  attendance: Attendance[];
  trainers: Trainer[];
  enquiries: Enquiry[];
};

export type MemberInput = Omit<Member, "id" | "joinedOn">;
export type PaymentInput = {
  amount: number;
  method: PayMethod;
  status: PayStatus;
  note?: string;
  date?: string;
};
export type CheckInResult = { ok: boolean; code: string; message: string };
