/*
  Warnings:

  - You are about to drop the column `videoUrl` on the `videos` table. All the data in the column will be lost.
  - Added the required column `filePath` to the `videos` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_videos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "filePath" TEXT NOT NULL,
    "thumbnail" TEXT,
    "duration" INTEGER,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "order" INTEGER NOT NULL,
    "lectureId" TEXT,
    "teacherId" TEXT NOT NULL,
    "originalFilename" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "videos_lectureId_fkey" FOREIGN KEY ("lectureId") REFERENCES "lectures" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "videos_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_videos" ("createdAt", "description", "duration", "id", "lectureId", "order", "originalFilename", "teacherId", "thumbnail", "title", "updatedAt") SELECT "createdAt", "description", "duration", "id", "lectureId", "order", "originalFilename", "teacherId", "thumbnail", "title", "updatedAt" FROM "videos";
DROP TABLE "videos";
ALTER TABLE "new_videos" RENAME TO "videos";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
