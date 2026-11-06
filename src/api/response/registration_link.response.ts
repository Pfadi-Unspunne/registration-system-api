import { ParentResponse } from 'src/api/response/parent.response';
import { ActivityResponse } from 'src/api/response/activity.response';

export class RegistrationLinkResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  participands!: RegistrationParticipandResponse[];
  parent!: ParentResponse;
  activity!: ActivityResponse;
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
