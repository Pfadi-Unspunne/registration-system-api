/*
  Warnings:

  - Added the required column `LevelId` to the `Activity` table without a default value. This is not possible if the table is not empty.
  - Added the required column `leaderId` to the `Activity` table without a default value. This is not possible if the table is not empty.
  - Added the required column `LevelId` to the `Leader` table without a default value. This is not possible if the table is not empty.
  - Added the required column `LevelId` to the `Participant` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Activity` ADD COLUMN `LevelId` VARCHAR(191) NOT NULL,
    ADD COLUMN `leaderId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Leader` ADD COLUMN `LevelId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Participant` ADD COLUMN `LevelId` VARCHAR(191) NOT NULL;

-- CreateTable
CREATE TABLE `Partisipant_Parent` (
    `id` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `participantId` VARCHAR(191) NOT NULL,
    `parentId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Participant` ADD CONSTRAINT `Participant_LevelId_fkey` FOREIGN KEY (`LevelId`) REFERENCES `Level`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Partisipant_Parent` ADD CONSTRAINT `Partisipant_Parent_participantId_fkey` FOREIGN KEY (`participantId`) REFERENCES `Participant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Partisipant_Parent` ADD CONSTRAINT `Partisipant_Parent_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `Parent`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Leader` ADD CONSTRAINT `Leader_LevelId_fkey` FOREIGN KEY (`LevelId`) REFERENCES `Level`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Activity` ADD CONSTRAINT `Activity_LevelId_fkey` FOREIGN KEY (`LevelId`) REFERENCES `Level`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Activity` ADD CONSTRAINT `Activity_leaderId_fkey` FOREIGN KEY (`leaderId`) REFERENCES `Leader`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
