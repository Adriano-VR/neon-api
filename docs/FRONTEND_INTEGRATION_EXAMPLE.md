# Integração Frontend - Sistema de Tokens

Este documento mostra como integrar o sistema de medição de tokens no frontend.

## 🔧 Configuração

### 1. Criar Hook para Token Usage
```typescript
// hooks/useTokenUsage.ts
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface TokenUsage {
  totalTokens: number;
  totalCost: number;
  totalRequests: number;
  limits: {
    monthlyTokenLimit?: number;
    dailyTokenLimit?: number;
    maxTokensPerRequest?: number;
  } | null;
  usagePercentage: {
    monthly: number;
    daily: number;
  };
}

export function useTokenUsage(workspaceId?: string) {
  const [usage, setUsage] = useState<TokenUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsage = async () => {
    try {
      setLoading(true);
      const response = await api.get('/token-usage/current-usage', {
        params: { workspaceId },
      });
      
      const data = response.data.data;
      const monthlyUsage = data.monthly.summary;
      const dailyUsage = data.daily.summary;
      const limits = data.monthly.limits;
      
      setUsage({
        totalTokens: monthlyUsage.totalTokens,
        totalCost: monthlyUsage.totalCost,
        totalRequests: monthlyUsage.totalRequests,
        limits,
        usagePercentage: {
          monthly: limits?.monthlyTokenLimit 
            ? (monthlyUsage.totalTokens / limits.monthlyTokenLimit) * 100 
            : 0,
          daily: limits?.dailyTokenLimit 
            ? (dailyUsage.totalTokens / limits.dailyTokenLimit) * 100 
            : 0,
        },
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao buscar dados de uso');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, [workspaceId]);

  return {
    usage,
    loading,
    error,
    refetch: fetchUsage,
  };
}
```

### 2. Componente de Dashboard de Tokens
```typescript
// components/TokenUsageDashboard.tsx
import React from 'react';
import { useTokenUsage } from '@/hooks/useTokenUsage';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface TokenUsageDashboardProps {
  workspaceId?: string;
}

export function TokenUsageDashboard({ workspaceId }: TokenUsageDashboardProps) {
  const { usage, loading, error, refetch } = useTokenUsage(workspaceId);

  if (loading) {
    return <div className="animate-pulse">Carregando dados de uso...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500">
        Erro: {error}
        <button onClick={refetch} className="ml-2 underline">
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!usage) {
    return <div>Nenhum dado de uso disponível</div>;
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-500';
    if (percentage >= 80) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total de Tokens */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Tokens Usados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usage.totalTokens.toLocaleString()}</div>
          {usage.limits?.monthlyTokenLimit && (
            <div className="text-xs text-muted-foreground">
              de {usage.limits.monthlyTokenLimit.toLocaleString()} tokens
            </div>
          )}
        </CardContent>
      </Card>

      {/* Custo Estimado */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Custo Estimado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${usage.totalCost.toFixed(4)}
          </div>
          <div className="text-xs text-muted-foreground">
            {usage.totalRequests} requisições
          </div>
        </CardContent>
      </Card>

      {/* Uso Mensal */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Uso Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${getUsageColor(usage.usagePercentage.monthly)}`}>
            {usage.usagePercentage.monthly.toFixed(1)}%
          </div>
          <Progress 
            value={usage.usagePercentage.monthly} 
            className="mt-2"
            indicatorClassName={getProgressColor(usage.usagePercentage.monthly)}
          />
          {usage.usagePercentage.monthly >= 80 && (
            <Badge variant="destructive" className="mt-2">
              {usage.usagePercentage.monthly >= 100 ? 'Limite Excedido' : 'Próximo ao Limite'}
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Uso Diário */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Uso Diário</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${getUsageColor(usage.usagePercentage.daily)}`}>
            {usage.usagePercentage.daily.toFixed(1)}%
          </div>
          <Progress 
            value={usage.usagePercentage.daily} 
            className="mt-2"
            indicatorClassName={getProgressColor(usage.usagePercentage.daily)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
```

### 3. Hook para Alertas de Limite
```typescript
// hooks/useTokenAlerts.ts
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface TokenAlert {
  id: string;
  limitType: string;
  status: 'ACTIVE' | 'WARNING' | 'EXCEEDED' | 'SUSPENDED';
  currentUsage: number;
  limitValue: number;
  usagePercentage: number;
  createdAt: string;
}

export function useTokenAlerts(workspaceId?: string) {
  const [alerts, setAlerts] = useState<TokenAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await api.get('/token-usage/alerts', {
          params: { 
            workspaceId,
            status: 'WARNING,EXCEEDED' 
          },
        });
        setAlerts(response.data.data);
      } catch (error) {
        console.error('Erro ao buscar alertas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
    
    // Atualizar alertas a cada 5 minutos
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [workspaceId]);

  return { alerts, loading };
}
```

### 4. Componente de Alertas
```typescript
// components/TokenAlerts.tsx
import React from 'react';
import { useTokenAlerts } from '@/hooks/useTokenAlerts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, XCircle } from 'lucide-react';

interface TokenAlertsProps {
  workspaceId?: string;
}

export function TokenAlerts({ workspaceId }: TokenAlertsProps) {
  const { alerts, loading } = useTokenAlerts(workspaceId);

  if (loading || alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <Alert
          key={alert.id}
          variant={alert.status === 'EXCEEDED' ? 'destructive' : 'default'}
        >
          {alert.status === 'EXCEEDED' ? (
            <XCircle className="h-4 w-4" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          <AlertDescription>
            <strong>
              {alert.status === 'EXCEEDED' ? 'Limite Excedido' : 'Aviso de Limite'}:
            </strong>{' '}
            {alert.limitType === 'monthly_tokens' && 'Tokens mensais'}{' '}
            ({alert.usagePercentage.toFixed(1)}% usado -{' '}
            {alert.currentUsage.toLocaleString()} de{' '}
            {alert.limitValue.toLocaleString()} tokens)
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
```

### 5. Integração no Chat com Verificação de Limite
```typescript
// components/ChatInterface.tsx
import React, { useState } from 'react';
import { useTokenUsage } from '@/hooks/useTokenUsage';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export function ChatInterface({ workspaceId, agentId }: {
  workspaceId: string;
  agentId: string;
}) {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { usage, refetch: refetchUsage } = useTokenUsage(workspaceId);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    // Verificar limite antes de enviar
    if (usage?.usagePercentage.monthly >= 100) {
      toast.error('Limite mensal de tokens atingido. Faça upgrade do seu plano.');
      return;
    }

    if (usage?.usagePercentage.daily >= 100) {
      toast.error('Limite diário de tokens atingido. Tente novamente amanhã.');
      return;
    }

    try {
      setIsLoading(true);
      
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message,
          agentId,
          workspaceId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        if (errorData.error === 'TOKEN_LIMIT_EXCEEDED') {
          toast.error(errorData.message, {
            description: 'Considere fazer upgrade do seu plano para continuar usando.',
            action: {
              label: 'Upgrade',
              onClick: () => {
                // Redirecionar para página de billing
                window.location.href = '/billing';
              },
            },
          });
          return;
        }
        
        throw new Error(errorData.message);
      }

      // Processar resposta stream...
      // Após sucesso, atualizar dados de uso
      refetchUsage();
      
    } catch (error: any) {
      toast.error('Erro ao enviar mensagem: ' + error.message);
    } finally {
      setIsLoading(false);
      setMessage('');
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Mostrar aviso se próximo ao limite */}
      {usage && usage.usagePercentage.monthly >= 80 && (
        <Alert variant={usage.usagePercentage.monthly >= 95 ? 'destructive' : 'default'}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Você usou {usage.usagePercentage.monthly.toFixed(1)}% do seu limite mensal de tokens.
            {usage.usagePercentage.monthly >= 95 && (
              <Button variant="link" className="p-0 h-auto ml-1">
                Fazer upgrade
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex space-x-2">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Digite sua mensagem..."
          disabled={isLoading || (usage?.usagePercentage.monthly >= 100)}
        />
        <Button 
          onClick={handleSendMessage}
          disabled={isLoading || !message.trim() || (usage?.usagePercentage.monthly >= 100)}
        >
          {isLoading ? 'Enviando...' : 'Enviar'}
        </Button>
      </div>
    </div>
  );
}
```

### 6. Página de Relatórios Detalhados
```typescript
// pages/TokenUsageReport.tsx
import React, { useState } from 'react';
import { TokenUsageDashboard } from '@/components/TokenUsageDashboard';
import { TokenAlerts } from '@/components/TokenAlerts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';

export function TokenUsageReport({ workspaceId }: { workspaceId: string }) {
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(),
  });

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Relatório de Uso de Tokens</h1>
        <DatePickerWithRange
          date={dateRange}
          onDateChange={setDateRange}
        />
      </div>

      {/* Alertas */}
      <TokenAlerts workspaceId={workspaceId} />

      {/* Dashboard Principal */}
      <TokenUsageDashboard workspaceId={workspaceId} />

      {/* Relatórios Detalhados */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="by-agent">Por Agente</TabsTrigger>
          <TabsTrigger value="by-user">Por Usuário</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Resumo do Período</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Gráficos e estatísticas gerais */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="by-agent">
          <Card>
            <CardHeader>
              <CardTitle>Uso por Agente</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Tabela/gráfico de uso por agente */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="by-user">
          <Card>
            <CardHeader>
              <CardTitle>Uso por Usuário</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Tabela/gráfico de uso por usuário */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Histórico Detalhado</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Timeline/lista de uso histórico */}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

## 🎯 Pontos Importantes

### 1. Tratamento de Erros
- Sempre trate erros de limite de forma amigável
- Ofereça opções de upgrade quando apropriado
- Mostre informações claras sobre o uso atual

### 2. UX/UI
- Use cores visuais para indicar níveis de uso (verde, amarelo, vermelho)
- Mostre progresso visual com barras de progresso
- Exiba alertas proativos antes de atingir limites

### 3. Performance
- Cache dados de uso para evitar muitas requisições
- Atualize dados em intervalos apropriados
- Use loading states durante carregamento

### 4. Acessibilidade
- Use cores e ícones para indicar status
- Forneça textos alternativos para elementos visuais
- Mantenha contraste adequado para leitura

Este sistema fornece uma experiência completa de monitoramento de tokens para os usuários, permitindo que eles acompanhem seu uso e tomem decisões informadas sobre seus planos.
