export type Role = "student" | "teacher" | "admin";
export interface User {
  id: string;
  name: string;
  role: Role;
  privileged: boolean;
}
export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  teacher: string;
  level: string;
  language: string;
  format: string;
  hours: number;
  price: number;
  original: number | null;
  image: string;
  status: string;
  featured: boolean;
  preview: boolean;
  trailer: string | null;
  skills: string[];
  rating: number | null;
  popularity: number;
  can_edit: boolean;
  paid: boolean;
  enrolled: boolean;
}
export interface Lesson {
  id: string;
  course: string;
  module: string;
  position: number;
  title: string;
  body: string | null;
  video: boolean;
  unlocked: boolean;
  done: boolean;
  seconds: number;
  notes: string;
  bookmarks: number[];
  resources: string[];
}
export interface Module {
  id: string;
  course: string;
  title: string;
  position: number;
}
export interface Product {
  id: string;
  title: string;
  price: number;
  kind: "course" | "bundle" | "pass";
  courses: string[];
  days?: number;
}
export interface Activity {
  id: string;
  course: string;
  title: string;
  body: string;
  created_at: string;
  author: string;
  parent?: string;
  rating?: number;
}
export interface Quiz {
  id: string;
  course: string;
  title: string;
  passing: number;
  minutes: number;
  attempts: number;
}
export interface Attempt {
  id: string;
  quiz: string;
  score: number | null;
  created_at: string;
  expires: string;
}
export interface Question {
  id: string;
  prompt: string;
  kind: string;
  options: string[];
}
export interface Assignment {
  id: string;
  course: string;
  title: string;
  body: string;
  deadline: string | null;
}
export interface Submission {
  peer_feedback: string[];
  id: string;
  assignment: string;
  student: string;
  url: string;
  marks: number | null;
  feedback: string;
  file: string | null;
}
export interface Order {
  id: string;
  title: string;
  amount: number;
  status: string;
  created_at: string;
}
export interface Certificate {
  id: string;
  title: string;
  name: string;
  revoked: boolean;
  created_at: string;
}
export interface Snapshot {
  peer_projects: { id: string; assignment: string; url: string }[];
  study: number;
  content: Record<string, string>;
  activity: {
    id: string;
    course: string;
    title: string;
    done: boolean;
    updated_at: string;
  }[];
  learners: {
    course: string;
    name: string;
    completed: number;
    last_seen: string;
  }[];
  me: User | null;
  courses: Course[];
  lessons: Lesson[];
  modules: Module[];
  wishlist: string[];
  products: Product[];
  cart: string[];
  classes: {
    id: string;
    course: string;
    title: string;
    starts: string;
    cancelled: boolean;
    replay: string | null;
  }[];
  posts: Activity[];
  reviews: Activity[];
  announcements: Activity[];
  quizzes: Quiz[];
  attempts: Attempt[];
  assignments: Assignment[];
  submissions: Submission[];
  orders: Order[];
  certificates: Certificate[];
  mandates: { id: string; title: string; state: string }[];
  subscription: string | null;
  users: User[];
  logs: { action: string; created_at: string }[];
  messages: { course: string; question: string; answer: string }[];
  tickets: { email: string; id: string; body: string; status: string }[];
  notifications: string[];
  metrics: Record<string, number>;
  categories: string[];
}
