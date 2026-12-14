import type { ApiStatusResponse, Gender } from '../../common';

export type Nomination = { id: string; name: string; gender: Gender; mass: boolean | null };

export type CreateNominationRequest = Omit<Nomination, 'id'>;

export type CreateNominationResponse = ApiStatusResponse;

export type UpdateNominationRequest = CreateNominationRequest;

export type UpdateNominationResponse = ApiStatusResponse;

export type GetNominationResponse = ApiStatusResponse & { nomination: Nomination | null };

export type GetAllNominationsResponse = ApiStatusResponse & { nominations: Nomination[] };
