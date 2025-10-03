# API Profile - Documentação

## 📋 Visão Geral

A API Profile fornece endpoints completos para gerenciamento de perfis de usuários no sistema FreeSpirit. Todos os endpoints requerem autenticação JWT.

## 🔐 Autenticação

Todos os endpoints requerem o header de autorização:
```
Authorization: Bearer <jwt_token>
```

## 📡 Endpoints

### 1. Criar Perfil
**POST** `/api/profile`

Cria um novo perfil para o usuário autenticado.

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Desenvolvedor apaixonado por tecnologia",
  "jobTitle": "Desenvolvedor Full Stack",
  "settings": {
    "theme": "dark",
    "notifications": true
  }
}
```

**Response (201):**
```json
{
  "id": "user-123",
  "name": "João Silva",
  "email": "joao@example.com",
  "slug": "joao-silva",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Desenvolvedor apaixonado por tecnologia",
  "emailConfirmed": false,
  "jobTitle": "Desenvolvedor Full Stack",
  "settings": {
    "theme": "dark",
    "notifications": true
  },
  "completedOnboarding": false,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 2. Buscar Todos os Perfis
**GET** `/api/profile?page=1&limit=10&search=joao`

Retorna uma lista paginada de perfis com opção de busca.

**Query Parameters:**
- `page` (number, default: 1): Página atual
- `limit` (number, default: 10): Itens por página
- `search` (string, optional): Termo de busca

**Response (200):**
```json
{
  "profiles": [
    {
      "id": "user-123",
      "name": "João Silva",
      "email": "joao@example.com",
      "slug": "joao-silva",
      "role": "self_maker",
      "profilePicture": "https://example.com/photo.jpg",
      "displayName": "João",
      "gender": "masculino",
      "birthDate": "1990-01-01T00:00:00.000Z",
      "cpf": "123.456.789-00",
      "whatsapp": "+5511999999999",
      "bio": "Desenvolvedor apaixonado por tecnologia",
      "emailConfirmed": false,
      "jobTitle": "Desenvolvedor Full Stack",
      "settings": {
        "theme": "dark",
        "notifications": true
      },
      "completedOnboarding": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

### 3. Buscar Meu Perfil
**GET** `/api/profile/me`

Retorna o perfil do usuário autenticado.

**Response (200):**
```json
{
  "id": "user-123",
  "name": "João Silva",
  "email": "joao@example.com",
  "slug": "joao-silva",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Desenvolvedor apaixonado por tecnologia",
  "emailConfirmed": false,
  "jobTitle": "Desenvolvedor Full Stack",
  "settings": {
    "theme": "dark",
    "notifications": true
  },
  "completedOnboarding": false,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 4. Buscar Perfil por ID
**GET** `/api/profile/:id`

Retorna um perfil específico por ID.

**Response (200):**
```json
{
  "id": "user-123",
  "name": "João Silva",
  "email": "joao@example.com",
  "slug": "joao-silva",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Desenvolvedor apaixonado por tecnologia",
  "emailConfirmed": false,
  "jobTitle": "Desenvolvedor Full Stack",
  "settings": {
    "theme": "dark",
    "notifications": true
  },
  "completedOnboarding": false,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 5. Atualizar Meu Perfil
**PUT** `/api/profile/me`

Atualiza o perfil do usuário autenticado.

**Body:**
```json
{
  "name": "João Silva Atualizado",
  "bio": "Nova bio atualizada",
  "jobTitle": "Senior Developer",
  "completedOnboarding": true
}
```

**Response (200):**
```json
{
  "id": "user-123",
  "name": "João Silva Atualizado",
  "email": "joao@example.com",
  "slug": "joao-silva-atualizado",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Nova bio atualizada",
  "emailConfirmed": false,
  "jobTitle": "Senior Developer",
  "settings": {
    "theme": "dark",
    "notifications": true
  },
  "completedOnboarding": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 6. Atualizar Perfil por ID
**PUT** `/api/profile/:id`

Atualiza um perfil específico por ID.

**Body:** Mesmo formato do endpoint anterior.

**Response (200):** Mesmo formato do endpoint anterior.

### 7. Deletar Meu Perfil
**DELETE** `/api/profile/me`

Deleta o perfil do usuário autenticado (soft delete).

**Response (200):**
```json
{
  "message": "Perfil deletado com sucesso"
}
```

### 8. Deletar Perfil por ID
**DELETE** `/api/profile/:id`

Deleta um perfil específico por ID (soft delete).

**Response (200):**
```json
{
  "message": "Perfil deletado com sucesso"
}
```

### 9. Buscar Perfil por Slug
**GET** `/api/profile/search/:slug`

Retorna um perfil específico por slug.

**Response (200):**
```json
{
  "id": "user-123",
  "name": "João Silva",
  "email": "joao@example.com",
  "slug": "joao-silva",
  "role": "self_maker",
  "profilePicture": "https://example.com/photo.jpg",
  "displayName": "João",
  "gender": "masculino",
  "birthDate": "1990-01-01T00:00:00.000Z",
  "cpf": "123.456.789-00",
  "whatsapp": "+5511999999999",
  "bio": "Desenvolvedor apaixonado por tecnologia",
  "emailConfirmed": false,
  "jobTitle": "Desenvolvedor Full Stack",
  "settings": {
    "theme": "dark",
    "notifications": true
  },
  "completedOnboarding": false,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 10. Estatísticas do Perfil
**GET** `/api/profile/stats/me`

Retorna estatísticas do perfil do usuário autenticado.

**Response (200):**
```json
{
  "dreams": 5,
  "goals": 3,
  "habits": 7,
  "healthMetrics": 2,
  "incomeSources": 1,
  "savedContents": 4,
  "communityConnections": 6
}
```

## 🚨 Códigos de Erro

### 400 - Bad Request
- Dados de entrada inválidos
- Perfil já existe para o usuário
- Validação de campos falhou

### 401 - Unauthorized
- Token JWT inválido ou ausente

### 404 - Not Found
- Perfil não encontrado

### 500 - Internal Server Error
- Erro interno do servidor

## 📝 Validações

### Campos Obrigatórios
- `name`: String (2-100 caracteres)
- `email`: Email válido

### Campos Opcionais
- `role`: Enum (super_admin, self_maker, mentor)
- `profilePicture`: URL válida
- `displayName`: String (máx 100 caracteres)
- `gender`: String (máx 50 caracteres)
- `birthDate`: Data válida (ISO 8601)
- `cpf`: Formato XXX.XXX.XXX-XX
- `whatsapp`: Número de telefone válido
- `bio`: String (máx 500 caracteres)
- `jobTitle`: String (máx 100 caracteres)
- `settings`: Objeto JSON
- `completedOnboarding`: Boolean

## 🔧 Funcionalidades Especiais

### Geração Automática de Slug
- O slug é gerado automaticamente baseado no nome
- Caracteres especiais são removidos
- Acentos são normalizados
- Se o slug já existe, um número é adicionado

### Soft Delete
- Perfis não são deletados permanentemente
- Campo `deletedAt` é preenchido com a data atual
- Perfis deletados não aparecem nas consultas

### Busca Inteligente
- Busca por nome, email, displayName e slug
- Case insensitive
- Suporte a paginação

### Estatísticas em Tempo Real
- Contagem de sonhos, metas, hábitos, etc.
- Dados sempre atualizados
- Performance otimizada

## 🎯 Logs Coloridos

Todos os endpoints incluem logs coloridos com emojis para facilitar o debug:

- 🎯 Início de operação
- 📝 Dados recebidos
- 🔍 Busca
- ✅ Sucesso
- ❌ Erro
- ⚠️ Aviso
- 🔧 Operação técnica
- 📊 Estatísticas
- 🗑️ Deleção
- 🔄 Atualização 