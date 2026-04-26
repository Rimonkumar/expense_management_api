import { Controller, Get, Query, BadRequestException, UseGuards, Req } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')
  async getSummary(@Query('month') month: string, @Req() req: any) {
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      throw new BadRequestException('Month must be in YYYY-MM format');
    }
    const summary = await this.reportsService.getSummary(month, req.user.userId);
    return {
      message: 'Monthly summary fetched successfully',
      result: summary,
    };
  }

  @Get('trend')
  async getTrend(
    @Query('from') from: string,
    @Query('to') to: string,
    @Req() req: any,
  ) {
    if (!from || !to || !/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to)) {
      throw new BadRequestException('Dates must be in YYYY-MM format');
    }
    const trends = await this.reportsService.getTrend(from, to, req.user.userId);
    return {
      message: 'Spending trends fetched successfully',
      result: trends,
    };
  }
}
