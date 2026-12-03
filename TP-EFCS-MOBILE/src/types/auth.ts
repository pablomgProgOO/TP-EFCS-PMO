import { User } from "firebase/auth";
export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatarUri: string | null;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean | undefined;
  profile: UserProfile | null;
  avatarUri: string | null;
  signup: (input: SignUpInput) => Promise<void>;
  signin: (email: string, password: string) => Promise<void>;
  signout: () => Promise<void>;
  updateAvatar: (uri: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}
