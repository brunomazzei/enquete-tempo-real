// Arquivo auxiliar para inicializar o Prisma Client
// Isso garante que temos apenas uma instância do Prisma em toda a aplicação
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;

