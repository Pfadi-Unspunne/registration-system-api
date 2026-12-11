import { ParentResponse } from 'src/api/response/parent.response';
import { ActivityResponse } from 'src/api/response/activity.response';

export class RegistrationLinkResponse {
  participands!: RegistrationParticipandResponse[];
  parent!: ParentResponse;
  activity!: ActivityResponse;
  comment?: string | null;
}

export class RegistrationParticipandResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  name!: string;
  lastName!: string;
  scoutsName!: string;
  email!: string;
  LevelId!: string;
  registered!: boolean | null;
}
