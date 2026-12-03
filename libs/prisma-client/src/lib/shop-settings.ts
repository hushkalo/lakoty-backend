import { type ShopSettings } from "../generated/client";

/** Id единственной записи настроек магазина. */
export const SHOP_SETTINGS_ID = "default";

export type ShopSettingsValues = Pick<
  ShopSettings,
  "prepaymentRequired" | "minPrepaymentAmount"
>;

/** Значения, если запись настроек ещё не создана (совпадают с дефолтами схемы). */
export const DEFAULT_SHOP_SETTINGS: ShopSettingsValues = {
  prepaymentRequired: true,
  minPrepaymentAmount: 200,
};

/** Читает настройки магазина; при отсутствии записи — значения по умолчанию. */
export async function readShopSettings(prisma: {
  shopSettings: {
    findUnique: (args: {
      where: { id: string };
    }) => Promise<ShopSettings | null>;
  };
}): Promise<ShopSettingsValues> {
  const settings = await prisma.shopSettings.findUnique({
    where: { id: SHOP_SETTINGS_ID },
  });
  return {
    prepaymentRequired:
      settings?.prepaymentRequired ?? DEFAULT_SHOP_SETTINGS.prepaymentRequired,
    minPrepaymentAmount:
      settings?.minPrepaymentAmount ??
      DEFAULT_SHOP_SETTINGS.minPrepaymentAmount,
  };
}
