import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../guard/auth.guard';
import { FilterService } from '../service/filter.service';
import { CreateFilterPayload } from '../payload/filter.payload';

@Controller('filter')
@UseGuards(AuthGuard)
export class FilterController {
  constructor(private filterService: FilterService) {}
  @Get()
  async listFilters() {
    return this.filterService.listFilters();
  }

  @Post()
  async insertFilters(@Body() payload: CreateFilterPayload) {
    return this.filterService.insertFilter(
      payload.name,
      payload.participantIds,
    );
  }

  @Patch(':id')
  async updateFilter(
    @Param('id') id: string,
    @Body() payload: CreateFilterPayload,
  ) {
    return this.filterService.updateFilter(
      id,
      payload.name,
      payload.participantIds,
    );
  }
}
