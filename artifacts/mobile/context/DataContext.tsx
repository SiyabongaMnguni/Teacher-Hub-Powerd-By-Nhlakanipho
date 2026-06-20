import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Teacher } from "./AuthContext";

export interface Resource {
  id: string;
  userId: string;
  userName: string;
  userSchool: string;
  userProvince: string;
  title: string;
  description: string;
  type: "document" | "test" | "video";
  url: string;
  grade: string;
  subject: string;
  province: string;
  likes: string[];
  createdAt: string;
}

interface DataContextType {
  resources: Resource[];
  teachers: Teacher[];
  addResource: (resource: Omit<Resource, "id" | "likes" | "createdAt">) => void;
  likeResource: (resourceId: string, userId: string) => void;
  getResourceById: (id: string) => Resource | undefined;
  getTeacherById: (id: string) => Teacher | undefined;
  refreshTeachers: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

const RESOURCES_KEY = "teacherhub_resources";
const SEEDED_KEY = "teacherhub_seeded_v2";
const SEED_TEACHERS_KEY = "teacherhub_seed_teachers";

const SEED_TEACHERS: Teacher[] = [
  {
    id: "seed-1",
    name: "Sarah Dlamini",
    email: "",
    password: "",
    school: "Westville High School",
    province: "KwaZulu-Natal",
    grade: "Grade 10",
    subject: "Mathematics",
    bio: "Passionate about making maths accessible to all learners. 8 years of teaching experience and always looking for new ways to inspire students.",
    phone: "",
    tiktok: "",
    otherLinks: [],
    joinedAt: new Date(Date.now() - 86400000 * 60).toISOString(),
  },
  {
    id: "seed-2",
    name: "John Mokwena",
    email: "",
    password: "",
    school: "Soweto Secondary School",
    province: "Gauteng",
    grade: "Grade 7-9",
    subject: "Life Sciences",
    bio: "Science teacher and nature enthusiast. Creating engaging lessons that connect learners with the natural world around them.",
    phone: "",
    tiktok: "",
    otherLinks: [],
    joinedAt: new Date(Date.now() - 86400000 * 90).toISOString(),
  },
  {
    id: "seed-3",
    name: "Priya Naidoo",
    email: "",
    password: "",
    school: "Cape Town Primary School",
    province: "Western Cape",
    grade: "Grade 4-6",
    subject: "English",
    bio: "Helping young learners fall in love with language and storytelling. Every child has a story worth telling.",
    phone: "",
    tiktok: "@ms_priya_teaches",
    otherLinks: ["https://www.youtube.com/@priyateaches"],
    joinedAt: new Date(Date.now() - 86400000 * 45).toISOString(),
  },
];

const SEED_RESOURCES: Resource[] = [
  {
    id: "res-1",
    userId: "seed-1",
    userName: "Sarah Dlamini",
    userSchool: "Westville High School",
    userProvince: "KwaZulu-Natal",
    title: "Grade 10 Algebra Test – Term 2",
    description:
      "A comprehensive test covering linear equations, quadratic equations, and algebraic expressions. Includes full memorandum. Suitable for Grade 10 Pure Maths learners.",
    type: "test",
    url: "",
    grade: "Grade 10",
    subject: "Mathematics",
    province: "KwaZulu-Natal",
    likes: [],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "res-2",
    userId: "seed-2",
    userName: "John Mokwena",
    userSchool: "Soweto Secondary School",
    userProvince: "Gauteng",
    title: "Photosynthesis – Notes & Diagrams",
    description:
      "Detailed lesson notes on photosynthesis with labelled chloroplast diagrams, the light and dark reactions, and fun classroom activities. Suitable for Grade 7–9.",
    type: "document",
    url: "",
    grade: "Grade 8",
    subject: "Life Sciences",
    province: "Gauteng",
    likes: [],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "res-3",
    userId: "seed-1",
    userName: "Sarah Dlamini",
    userSchool: "Westville High School",
    userProvince: "KwaZulu-Natal",
    title: "Khan Academy – Linear Equations Video Series",
    description:
      "An excellent free video series covering linear equations from basics to advanced. Perfect for Grade 10 learners who need extra support or exam revision.",
    type: "video",
    url: "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:linear-equations-graphs",
    grade: "Grade 10",
    subject: "Mathematics",
    province: "KwaZulu-Natal",
    likes: [],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "res-4",
    userId: "seed-3",
    userName: "Priya Naidoo",
    userSchool: "Cape Town Primary School",
    userProvince: "Western Cape",
    title: "Creative Writing Lesson Plan – Grade 4",
    description:
      "A fun and engaging lesson plan for creative writing. Includes warm-up activities, story starters, peer review exercises, and a simple assessment rubric.",
    type: "document",
    url: "",
    grade: "Grade 4",
    subject: "English",
    province: "Western Cape",
    likes: [],
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: "res-5",
    userId: "seed-2",
    userName: "John Mokwena",
    userSchool: "Soweto Secondary School",
    userProvince: "Gauteng",
    title: "Grade 7 Science Test – Ecosystems & Biodiversity",
    description:
      "End-of-term test on ecosystems, food chains, biodiversity, and environmental conservation. Includes multiple choice, short answer, and extended writing. Memorandum included.",
    type: "test",
    url: "",
    grade: "Grade 7",
    subject: "Life Sciences",
    province: "Gauteng",
    likes: [],
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  useEffect(() => {
    initData();
  }, []);

  async function initData() {
    const seeded = await AsyncStorage.getItem(SEEDED_KEY);
    if (!seeded) {
      await AsyncStorage.setItem(RESOURCES_KEY, JSON.stringify(SEED_RESOURCES));
      await AsyncStorage.setItem(SEED_TEACHERS_KEY, JSON.stringify(SEED_TEACHERS));
      await AsyncStorage.setItem(SEEDED_KEY, "1");
      setResources(SEED_RESOURCES);
      setTeachers(SEED_TEACHERS);
    } else {
      const resJson = await AsyncStorage.getItem(RESOURCES_KEY);
      setResources(resJson ? JSON.parse(resJson) : []);
      await refreshTeachers();
    }
  }

  async function refreshTeachers() {
    const usersJson = await AsyncStorage.getItem("teacherhub_users");
    const realUsers: Teacher[] = usersJson ? JSON.parse(usersJson) : [];
    const seedJson = await AsyncStorage.getItem(SEED_TEACHERS_KEY);
    const seedTeachers: Teacher[] = seedJson ? JSON.parse(seedJson) : SEED_TEACHERS;
    setTeachers([...seedTeachers, ...realUsers]);
  }

  function addResource(resource: Omit<Resource, "id" | "likes" | "createdAt">) {
    const newResource: Resource = {
      ...resource,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      likes: [],
      createdAt: new Date().toISOString(),
    };
    const updated = [newResource, ...resources];
    setResources(updated);
    AsyncStorage.setItem(RESOURCES_KEY, JSON.stringify(updated));
  }

  function likeResource(resourceId: string, userId: string) {
    const updated = resources.map((r) => {
      if (r.id !== resourceId) return r;
      const liked = r.likes.includes(userId);
      return {
        ...r,
        likes: liked
          ? r.likes.filter((id) => id !== userId)
          : [...r.likes, userId],
      };
    });
    setResources(updated);
    AsyncStorage.setItem(RESOURCES_KEY, JSON.stringify(updated));
  }

  function getResourceById(id: string) {
    return resources.find((r) => r.id === id);
  }

  function getTeacherById(id: string) {
    return teachers.find((t) => t.id === id);
  }

  return (
    <DataContext.Provider
      value={{
        resources,
        teachers,
        addResource,
        likeResource,
        getResourceById,
        getTeacherById,
        refreshTeachers,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
