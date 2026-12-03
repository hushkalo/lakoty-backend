-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "discountAmount" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "OrderProduct" ALTER COLUMN "discount" SET DATA TYPE DOUBLE PRECISION;

