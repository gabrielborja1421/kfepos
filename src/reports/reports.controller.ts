import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('sold-products')
  soldProducts(@Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.soldProductsByDateRange(from, to);
  }

  @Get('top3')
  top3() {
    return this.reportsService.top3Products();
  }

  @Get('chart-by-product')
  chart(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reportsService.salesChartByProduct(from, to);
  }
}
