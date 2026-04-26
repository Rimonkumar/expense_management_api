import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { CategoryModule } from './category/category.module';
import { ExpenseModule } from './expense/expense.module';
import { ReportsModule } from './reports/reports.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { BudgetModule } from './budget/budget.module';
import { RecurringExpenseModule } from './recurring-expense/recurring-expense.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI') || configService.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    CategoryModule,
    ExpenseModule,
    ReportsModule,
    UserModule,
    AuthModule,
    BudgetModule,
    RecurringExpenseModule,
    UploadsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
