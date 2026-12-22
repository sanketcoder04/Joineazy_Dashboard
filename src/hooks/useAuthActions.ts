import type { Dispatch, SetStateAction } from "react";
import type { User } from "../types/user.types";
import type { Course } from "../types/course.types";
import type { RegisterInput, ActionResult } from "../context/AppContext";
import { createId, storageService } from "../services/storage.service";

interface UseAuthActionsProps {
  users: User[];
  setUsers: Dispatch<SetStateAction<User[]>>;
  setCourses: Dispatch<SetStateAction<Course[]>>;
  setCurrentUser: Dispatch<SetStateAction<User | null>>;
}

export const useAuthActions = ({
  users,
  setUsers,
  setCourses,
  setCurrentUser,
}: UseAuthActionsProps) => {
  const login = (email: string, password: string): ActionResult => {
    if (!email.trim() || !password.trim()) {
      return {
        success: false,
        message: "Email and password are required.",
      };
    }

    const user = users.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (!user) {
      return {
        success: false,
        message: "No account found with this email.",
      };
    }

    // Seed users have no password, so any non-empty password works
    // for demo accounts. Registered accounts require exact matching.
    if (user.password && user.password !== password) {
      return {
        success: false,
        message: "Incorrect password.",
      };
    }

    const token = btoa(
      JSON.stringify({
        sub: user.id,
        role: user.role,
        issuedAt: Date.now(),
      }),
    );

    setCurrentUser(user);
    storageService.setCurrentUser(user);
    storageService.setToken(token);

    return { success: true };
  };

  const register = (data: RegisterInput): ActionResult => {
    if (!data.name.trim() || !data.email.trim() || !data.password.trim()) {
      return {
        success: false,
        message: "Please fill in all required fields.",
      };
    }

    const emailExists = users.some(
      (user) => user.email.toLowerCase() === data.email.trim().toLowerCase(),
    );

    if (emailExists) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    const newUser: User = {
      id: createId(),
      name: data.name.trim(),
      email: data.email.trim(),
      password: data.password,
      role: data.role,
    };

    setUsers((previous) => [...previous, newUser]);

    if (newUser.role === "ADMIN") {
      const newCourse: Course = {
        id: createId(),
        title: "My First Course",
        code: `COURSE-${Date.now().toString().slice(-5)}`,
        description: "Your first course workspace.",
        professorId: newUser.id,
        studentIds: [],
      };

      setCourses((previous) => [...previous, newCourse]);
    }

    const token = btoa(
      JSON.stringify({
        sub: newUser.id,
        role: newUser.role,
        issuedAt: Date.now(),
      }),
    );

    setCurrentUser(newUser);
    storageService.setCurrentUser(newUser);
    storageService.setToken(token);

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    storageService.clearAuth();
  };

  return {
    login,
    register,
    logout,
  };
};
