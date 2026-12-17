-- AlterTable
ALTER TABLE "File" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'General',
ADD COLUMN     "taskId" INTEGER;

-- AddForeignKey
ALTER TABLE "File" ADD CONSTRAINT "File_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;
