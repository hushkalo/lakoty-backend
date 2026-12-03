import { Module } from "@nestjs/common";
import { PrismaModule } from "@libs/prisma-client";
import { SettingsController } from "./settings.controller";

@Module({
  imports: [PrismaModule],
  controllers: [SettingsController],
})
export class SettingsModule {}
