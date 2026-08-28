-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "enterpriseId" INTEGER NOT NULL DEFAULT 1;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "enterprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
