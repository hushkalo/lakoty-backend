import { Injectable } from "@nestjs/common";
import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  PrismaService,
  readShopSettings,
  SHOP_SETTINGS_ID,
} from "@libs/prisma-client";
import { runTool } from "../mcp.utils";

const settingsHelp =
  "prepaymentRequired — whether cash-on-delivery orders in Lakotiy Store require a minimum online prepayment via Monobank before the order is created (when off, cash-on-delivery orders go to KeyCRM right away without any payment); minPrepaymentAmount — that prepayment in UAH (the full sum if the order is cheaper). Full online payment is not affected.";

/** Store-wide settings that the shop owner can switch without a redeploy. */
@Injectable()
export class SettingsMcpTools {
  constructor(private readonly prisma: PrismaService) {}

  register(server: McpServer) {
    server.registerTool(
      "get_shop_settings",
      {
        description: `Get Lakotiy Store checkout settings. ${settingsHelp}`,
        inputSchema: {},
        annotations: { readOnlyHint: true },
      },
      () => runTool(() => readShopSettings(this.prisma)),
    );

    server.registerTool(
      "set_shop_settings",
      {
        description: `Change Lakotiy Store checkout settings; takes effect for new checkouts immediately. Pass only the fields to change. ${settingsHelp}`,
        inputSchema: {
          prepaymentRequired: z
            .boolean()
            .optional()
            .describe("Turn the mandatory prepayment on (true) or off (false)"),
          minPrepaymentAmount: z
            .number()
            .int()
            .min(1)
            .max(100000)
            .optional()
            .describe("Minimum prepayment, UAH"),
        },
        annotations: { idempotentHint: true },
      },
      ({ prepaymentRequired, minPrepaymentAmount }) =>
        runTool(async () => {
          if (
            prepaymentRequired === undefined &&
            minPrepaymentAmount === undefined
          ) {
            throw new Error(
              "Nothing to change: pass prepaymentRequired and/or minPrepaymentAmount",
            );
          }
          const current = await readShopSettings(this.prisma);
          const next = {
            prepaymentRequired:
              prepaymentRequired ?? current.prepaymentRequired,
            minPrepaymentAmount:
              minPrepaymentAmount ?? current.minPrepaymentAmount,
          };
          await this.prisma.shopSettings.upsert({
            where: { id: SHOP_SETTINGS_ID },
            create: { id: SHOP_SETTINGS_ID, ...next },
            update: next,
          });
          return readShopSettings(this.prisma);
        }),
    );
  }
}
