import { Prisma } from "@prisma/client";

export const PROFILES_CONSTANTS_SEED: Prisma.ProfileCreateInput[] = [
    {
        id: 'd7cc214d-1ca7-4156-a1cc-dc561f096a13',
        name: 'Pedro Silva',
        email: 'pedro@supersquad.com',
        username: 'pedro-silva',
        role: 'admin' as const,
        bio: 'Desenvolvedor e administrador do sistema',
        whatsapp: '+5511777777777',
        gender: 'male',
        birthDate: new Date('1992-12-10'),
        settings: {
            theme: 'dark',
            notifications: false,
            language: 'pt-BR'
        }
    },
    {
        id: 'e63bcedb-2614-4b15-8e46-d88627357643',
        name: 'Maria Santos',
        email: 'maria@supersquad.com',
        username: 'maria-santos',
        role: 'editor' as const,
        bio: 'Product Manager especializada em produtos digitais e experiência do usuário',
        whatsapp: '+5511888888888',
        gender: 'female',
        birthDate: new Date('1985-08-20'),
        settings: {
            theme: 'light',
            notifications: true,
            language: 'pt-BR'
        }
    },
    {
        id: 'c6d7424b-4105-43a7-98ab-e88e7dce6cd0',
        name: 'João Silva',
        email: 'joao@supersquad.com',
        username: 'joao-silva',
        role: 'admin' as const,
        bio: 'Desenvolvedor Full Stack apaixonado por tecnologia e inovação',
        whatsapp: '+5511999999999',
        gender: 'male',
        birthDate: new Date('1990-05-15'),
        settings: {
            theme: 'dark',
            notifications: true,
            language: 'pt-BR'
        }
    }
];