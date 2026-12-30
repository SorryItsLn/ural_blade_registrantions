import type { ApiStatusResponse, Gender } from '../../common';

export type User = {
  id: string;
  name: string;
  surname: string;
  patronymic: string | null;
  date_birth: string;
  phone: string;
  gender: Gender;
  club: string;
  city: string;
  avatar_photo: string | null;
  username: string;
  marshal: boolean;
};

export type CreateUserRequest = Omit<User, 'id' | 'avatar_photo' | 'marshal'> & {
  password: string;
};

export type CreateUserResponse = ApiStatusResponse;

export type UpdateUserRequest = Omit<CreateUserRequest, 'password' | 'username'>;

export type UpdateUserResponse = ApiStatusResponse;

export type GetUserResponse = ApiStatusResponse & { user: User | null };

export type GetUserMeResponse = User;

export type UploadUserPhotoResponse = ApiStatusResponse;
