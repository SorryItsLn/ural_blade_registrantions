import type { ApiStatusResponse, Gender } from '../../common';

export type NominationType = '3 на 3' | '5 на 5' | '12 на 12' | '30 на 30';

export type NominationName =
  | '3 на 3'
  | '5 на 5'
  | '12 на 12'
  | '30 на 30'
  | 'Алебарда'
  | 'Щит и меч'
  | 'Баклер'
  | 'Полуторный меч';

export type PrefixNomination = 'Школьники' | 'Юниоры' | 'Смена';

export type Nomination = {
  id: string;
  name: NominationName;
  prefix: PrefixNomination | null;
  gender: Gender;
  mass: boolean | null;
};

export type CreateNominationRequest = Omit<Nomination, 'id'>;

export type CreateNominationResponse = ApiStatusResponse;

export type UpdateNominationRequest = CreateNominationRequest;

export type UpdateNominationResponse = ApiStatusResponse;

export type GetNominationResponse = ApiStatusResponse & { nomination: Nomination | null };

export type GetAllNominationsResponse = ApiStatusResponse & { nominations: Nomination[] };
