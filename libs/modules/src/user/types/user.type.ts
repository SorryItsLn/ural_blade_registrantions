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
  avatar_photo: string;
  username: string;
};

export type CreateUserRequest = Omit<User, 'id'> & { password: string };

export type CreateUserResponse = ApiStatusResponse;

export type UpdateUserRequest = CreateUserRequest;

export type UpdateUserResponse = ApiStatusResponse;

export type GetUserResponse = ApiStatusResponse & { user: User | null };

export type GetUserMeResponse = User;

export type UploadUserPhotoResponse = ApiStatusResponse;
