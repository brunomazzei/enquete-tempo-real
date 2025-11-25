-- CreateTable
CREATE TABLE "Enquete" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pergunta" TEXT NOT NULL,
    "criadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Opcao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "texto" TEXT NOT NULL,
    "votos" INTEGER NOT NULL DEFAULT 0,
    "idEnquete" TEXT NOT NULL,
    CONSTRAINT "Opcao_idEnquete_fkey" FOREIGN KEY ("idEnquete") REFERENCES "Enquete" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Opcao_idEnquete_idx" ON "Opcao"("idEnquete");
