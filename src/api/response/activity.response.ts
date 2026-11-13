export class ActivityResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  name!: string;
  description!: string;
  startDate!: Date;
  endDate!: Date;
  LevelId?: string | null;
  leaderId!: string;
}
