export class ParticipantResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  name!: string;
  lastName!: string;
  scoutsName!: string;
  email!: string;
  LevelId!: string;
  registered?: boolean | null;
}
