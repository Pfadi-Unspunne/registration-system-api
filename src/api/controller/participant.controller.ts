import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ParticipantService } from 'src/api/service/participant.service';
import {
  CreateParticipantPayload,
  UpateParticpantPayload,
} from 'src/api/payload/participant.payload';
import { ParticipantResponse } from 'src/api/response/participant.response';
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';

@Controller('participant')
@UseGuards(AuthGuard)
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) { }

  @Get()
  async listParticipadts(
    @Query('filter') filterId?: string,
  ): Promise<ParticipantResponse[]> {
    return this.participantService.listParticipants(filterId);
  }

  @UseGuards(AdminGuard)
  @Post()
  async insertParticipant(
    @Body() payload: CreateParticipantPayload,
  ): Promise<ParticipantResponse> {
    return this.participantService.insertParticipant(payload);
  }

  @UseGuards(AdminGuard)
  @Patch('/:id')
  async patchParticipant(
    @Param() params: { id: string },
    @Body() payload: UpateParticpantPayload,
  ) {
    return this.participantService.updateParticipant(params.id, payload);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteParticipant(@Param('id') id: string): Promise<void> {
    return this.participantService.deleteParticipant(id);
  }
}
