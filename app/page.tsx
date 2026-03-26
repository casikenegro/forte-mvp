"use client";

import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardView } from "@/components/dashboard-view";
import { ActivitiesView, type Activity } from "@/components/activities-view";
import { UsersView } from "@/components/users-view";
import { PlansView } from "@/components/plans-view";
import {
  CreateClassButton,
  type GymClass,
} from "@/components/create-class-button";

import { RegisterForm } from "@/components/register-form";
import { LoginForm } from "@/components/login-form";
import { Dumbbell, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users as UsersIcon,
  ClipboardList,
  UserPlus as UserPlusIcon,
  Dumbbell as DumbbellIcon,
} from "lucide-react";

export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipType: "básica" | "premium" | "vip";
  startDate: string;
  lastPayment: string;
  status: "activo" | "vencido";
};

export type TrainingPlan = {
  id: string;
  name: string;
  description?: string;
  items: Array<{ type: "activity" | "class"; id: string }>;
};

export default function GymManagementPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState<string>("dashboard");

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);
  const [members, setMembers] = useState<Member[]>([
    {
      id: "1",
      name: "Carlos Rodríguez",
      email: "carlos@email.com",
      phone: "+34 612 345 678",
      membershipType: "premium",
      startDate: "2024-01-15",
      lastPayment: "2025-01-05",
      status: "activo",
    },
    {
      id: "2",
      name: "María González",
      email: "maria@email.com",
      phone: "+34 623 456 789",
      membershipType: "básica",
      startDate: "2023-11-20",
      lastPayment: "2024-12-20",
      status: "vencido",
    },
    {
      id: "3",
      name: "Juan Martínez",
      email: "juan@email.com",
      phone: "+34 634 567 890",
      membershipType: "vip",
      startDate: "2024-03-10",
      lastPayment: "2025-01-08",
      status: "activo",
    },
  ]);

  const [activities, setActivities] = useState<Activity[]>([
    {
      id: "a-1",
      name: "Sala de máquinas",
      description: "Zona de pesas y máquinas",
      active: true,
      category: "Máquinas",
      schedule: "L-D 6:00–22:00",
      capacity: 40,
    },
    {
      id: "a-2",
      name: "CrossFit",
      description: "Entrenamiento funcional de alta intensidad",
      active: true,
      category: "CrossFit",
      schedule: "L-V 7:00–20:00",
      capacity: 20,
    },
    {
      id: "a-3",
      name: "Boxeo",
      description: "Clases de boxeo y sacos",
      active: true,
      category: "Boxeo",
      schedule: "L-V 8:00–19:00",
      capacity: 15,
    },
    {
      id: "a-4",
      name: "Spinning",
      description: "Ciclismo indoor en grupo",
      active: true,
      category: "Spinning",
      schedule: "L-V 7:00–21:00",
      capacity: 25,
    },
    {
      id: "a-5",
      name: "Natación",
      description: "Piscina para entrenamiento libre y clases",
      active: true,
      category: "Natación",
      schedule: "L-D 6:00–22:00",
      capacity: 30,
    },
    {
      id: "a-6",
      name: "Sauna",
      description: "Zona de relajación y recuperación",
      active: true,
      category: "Sauna",
      schedule: "L-D 9:00–21:00",
      capacity: 10,
    },
  ]);

  const [classes, setClasses] = useState<GymClass[]>([]);
  const [plans, setPlans] = useState<TrainingPlan[]>([]);

  const getAuthToken = async () => {
    return user ? user.getIdToken() : null;
  };

  const handleLogout = () => { if (auth) signOut(auth); };

  const handleAddMember = (newMember: Omit<Member, "id">) => {
    const member: Member = {
      ...newMember,
      id: Date.now().toString(),
    };
    setMembers((prev) => [...prev, member]);
  };

  const handleUpdatePayment = (id: string) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id
          ? {
              ...member,
              lastPayment: new Date().toISOString().split("T")[0],
              status: "activo" as const,
            }
          : member
      )
    );
  };

  const handleAddActivity = (newActivity: Omit<Activity, "id">) => {
    const activity: Activity = {
      ...newActivity,
      id: `a-${Date.now()}`,
    };
    setActivities((prev) => [...prev, activity]);
  };

  const handleToggleActivity = (id: string) => {
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const handleAddClass = (newClass: Omit<GymClass, "id">) => {
    const gymClass: GymClass = {
      ...newClass,
      id: `c-${Date.now()}`,
    };
    setClasses((prev) => [...prev, gymClass]);
  };

  const handleAddPlan = (plan: Omit<TrainingPlan, "id">) => {
    const p: TrainingPlan = { ...plan, id: `p-${Date.now()}` };
    setPlans((prev) => [...prev, p]);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm onSuccess={() => {}} />;
  }

  return (
    <div className="min-h-svh w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="mx-auto w-full max-w-none px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600">
              <Dumbbell className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Forte</h1>
              <p className="text-xs text-slate-400">
                Panel administrativo del gimnasio
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CreateClassButton
              activities={activities}
              onAddClass={handleAddClass}
            />
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
            </Button>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="mb-6 inline-flex w-full flex-wrap gap-2 bg-slate-900/50 border border-slate-800 rounded-lg p-1">
            <TabsTrigger
              value="dashboard"
              className="text-white bg-slate-800/50 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className="text-white bg-slate-800/50 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <UsersIcon className="mr-2 h-4 w-4" />
              Usuarios
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="text-white bg-slate-800/50 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <UserPlusIcon className="mr-2 h-4 w-4" />
              Registrar Usuario
            </TabsTrigger>
            <TabsTrigger
              value="activities"
              className="text-white bg-slate-800/50 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <Dumbbell className="mr-2 h-4 w-4" />
              Actividades
            </TabsTrigger>
            <TabsTrigger
              value="planes"
              className="text-white bg-slate-800/50 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <ClipboardList className="mr-2 h-4 w-4" />
              Planes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardView
              members={members}
              classes={classes}
              activities={activities}
            />
          </TabsContent>

          <TabsContent value="register">
            <RegisterForm onAddMember={handleAddMember} />
          </TabsContent>

          <TabsContent value="users">
            <UsersView
              members={members}
              onUpdatePayment={handleUpdatePayment}
            />
          </TabsContent>

          <TabsContent value="activities">
            <ActivitiesView
              activities={activities}
              onAddActivity={handleAddActivity}
              onToggleActive={handleToggleActivity}
            />
          </TabsContent>

          <TabsContent value="planes">
            <PlansView
              plans={plans}
              activities={activities}
              classes={classes}
              onAddPlan={handleAddPlan}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
