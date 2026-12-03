import { Controller, Get } from "@nestjs/common";
import {
  ApiOperation,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { PrismaService, readShopSettings } from "@libs/prisma-client";

export class CheckoutSettingsDto {
  @ApiProperty({
    description:
      "Whether cash-on-delivery orders require a minimum online prepayment",
    example: true,
  })
  prepaymentRequired: boolean;

  @ApiProperty({
    description:
      "Minimum online prepayment for cash-on-delivery orders, UAH (the full sum if the order is cheaper)",
    example: 200,
  })
  minPrepaymentAmount: number;
}

@ApiTags("Settings")
@Controller("settings")
export class SettingsController {
  constructor(private readonly prisma: PrismaService) {}

  @ApiOperation({ summary: "Checkout settings (prepayment flag and amount)" })
  @ApiResponse({ status: 200, type: CheckoutSettingsDto })
  @Get("checkout")
  getCheckoutSettings(): Promise<CheckoutSettingsDto> {
    return readShopSettings(this.prisma);
  }
}
