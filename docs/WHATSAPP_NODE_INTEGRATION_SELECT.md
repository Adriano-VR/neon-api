# Select de Integrações WhatsApp no Nó de Envio

## Resumo da Implementação

### Problema Identificado

O formulário do nó WhatsApp estava usando um campo de texto livre para a integração, o que poderia causar erros e inconsistências.

### Solução Implementada

Substituição do campo de texto por um **Select** que lista automaticamente as integrações WhatsApp do workspace atual.

## Funcionalidades Implementadas

### 1. **Busca Automática de Integrações**

- Carrega integrações do workspace atual
- Filtra apenas integrações com app `whatsapp-web`
- Inclui sessões ativas e conectadas
- Busca realizada quando o formulário é aberto

### 2. **Interface do Select**

- **Placeholder dinâmico**:
  - "Carregando integrações..." durante o carregamento
  - "Nenhuma integração WhatsApp encontrada" quando não há integrações
  - "Selecione uma integração" quando há opções disponíveis
- **Indicador de sessões**: Badge mostrando quantas sessões ativas cada integração possui
- **Estado de loading**: Select desabilitado durante o carregamento

### 3. **Validação e Feedback**

- Mensagem de aviso quando não há integrações disponíveis
- Atualização automática do nome da integração quando selecionada
- Tratamento de erros com logs detalhados

## Código Implementado

### Imports Adicionados

```typescript
import { useWorkspacesStore } from '@/stores/workspaces-store';
import { findWithQueryImpl } from '@/lib/api';
import { Credential } from '@/types/credential';
```

### Estados Adicionados

```typescript
const { currentWorkspace } = useWorkspacesStore();
const [credentials, setCredentials] = useState<Credential[]>([]);
const [loadingCredentials, setLoadingCredentials] = useState(false);
```

### Função de Busca de Integrações

```typescript
const fetchWhatsAppCredentials = async () => {
  if (!currentWorkspace?.id) {
    console.log('⚠️ Nenhum workspace selecionado');
    setCredentials([]);
    return;
  }

  try {
    setLoadingCredentials(true);
    console.log(
      '🔍 Buscando integrações WhatsApp para workspace:',
      currentWorkspace.id,
    );

    const data = await findWithQueryImpl<Credential>({
      entity: 'credentials',
      query: {
        where: {
          workspaceId: currentWorkspace.id,
          app: {
            slug: 'whatsapp-web',
          },
        },
        include: {
          app: true,
          whatsappSessions: {
            where: {
              isActive: true,
              status: 'CONNECTED',
            },
          },
        },
      },
    });

    console.log('✅ Integrações WhatsApp carregadas:', data);
    setCredentials(data || []);
  } catch (error) {
    console.error('❌ Erro ao buscar integrações WhatsApp:', error);
    setCredentials([]);
  } finally {
    setLoadingCredentials(false);
  }
};
```

### useEffect para Carregamento

```typescript
useEffect(() => {
  if (isEditing) {
    fetchWhatsAppCredentials();
  }
}, [currentWorkspace?.id, isEditing]);
```

### Função de Atualização

```typescript
const handleCredentialChange = (credentialId: string) => {
  const selectedCredential = credentials.find((int) => int.id === credentialId);
  setEditData((prev) => ({
    ...prev,
    credentialId,
    credentialName: selectedCredential?.name || '',
  }));
};
```

## Interface do Select

### Estrutura do SelectItem

```typescript
{credentials.map((credential) => (
  <SelectItem
    key={credential.id}
    value={credential.id}
    className={`${theme === "dark" ? "text-gray-100 hover:bg-gray-700" : ""}`}
  >
    <div className="flex items-center gap-2">
      <span>{credential.name || credential.slug}</span>
      {credential.whatsappSessions && credential.whatsappSessions.length > 0 && (
        <Badge variant="outline" className="text-xs">
          {credential.whatsappSessions.length} sessão{credential.whatsappSessions.length > 1 ? 'ões' : 'ão'}
        </Badge>
      )}
    </div>
  </SelectItem>
))}
```

### Mensagem de Aviso

```typescript
{credentials.length === 0 && !loadingCredentials && (
  <p className="text-xs text-orange-600 mt-1">
    ⚠️ Nenhuma integração WhatsApp ativa encontrada neste workspace.
  </p>
)}
```

## Benefícios da Implementação

### 1. **Prevenção de Erros**

- Elimina digitação manual de nomes de integração
- Garante que apenas integrações válidas sejam selecionadas
- Evita erros de digitação e inconsistências

### 2. **Experiência do Usuário**

- Interface mais intuitiva e profissional
- Feedback visual sobre o status das integrações
- Carregamento automático baseado no workspace

### 3. **Manutenibilidade**

- Código mais robusto e menos propenso a erros
- Integração automática com o sistema de workspaces
- Logs detalhados para debugging

### 4. **Consistência**

- Interface padronizada com outros selects do sistema
- Comportamento consistente com o design system
- Integração com o sistema de temas (dark/light)

## Próximos Passos Sugeridos

1. **Cache de Integrações**: Implementar cache para evitar requisições desnecessárias
2. **Refresh Manual**: Adicionar botão para recarregar integrações
3. **Filtros Avançados**: Permitir filtrar por status ou tipo de integração
4. **Validação de Sessões**: Alertar quando integração não possui sessões ativas
5. **Testes**: Implementar testes unitários para a funcionalidade

## Arquivos Modificados

- `apps/frontend/src/app/(logged)/flows/flow-builder/nodes/whatsapp-send-message-node.tsx`

## Dependências Utilizadas

- `@/stores/workspaces-store` - Para obter o workspace atual
- `@/lib/api` - Para buscar integrações da API
- `@/types/credential` - Para tipagem das integrações
