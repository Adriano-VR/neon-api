import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

console.log('🔐 Configurando políticas de RLS no Supabase...')

async function setupRLSPolicies() {
  try {
    // 1. Habilitar RLS em todas as tabelas
    console.log('📋 Habilitando RLS em todas as tabelas...')
    
    const tables = [
      'profile',
      'organization', 
      'organization_member',
      'address',
      'activity',
      'group',
      'project',
      'link',
      'community_connection',
      'content',
      'saved_content',
      'agent'
    ]

    for (const table of tables) {
      await supabase.rpc('exec_sql', {
        sql: `ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`
      })
      console.log(`✅ RLS habilitado em: ${table}`)
    }

    // 2. Políticas para tabela profile
    console.log('👤 Configurando políticas para profile...')
    
    // Usuário pode ver apenas seu próprio perfil
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can view own profile" ON profile
        FOR SELECT USING (auth.uid() = id);
      `
    })

    // Usuário pode atualizar apenas seu próprio perfil
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can update own profile" ON profile
        FOR UPDATE USING (auth.uid() = id);
      `
    })

    // Usuário pode inserir seu próprio perfil
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can insert own profile" ON profile
        FOR INSERT WITH CHECK (auth.uid() = id);
      `
    })

    // 3. Políticas para organization
    console.log('🏢 Configurando políticas para organization...')
    
    // Membros da organização podem ver a organização
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Organization members can view organization" ON organization
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM organization_member 
            WHERE organization_id = organization.id 
            AND profile_id = auth.uid()
            AND status = 'active'
          )
        );
      `
    })

    // Criador da organização pode gerenciar
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Organization creator can manage" ON organization
        FOR ALL USING (created_by_id = auth.uid());
      `
    })

    // 4. Políticas para organization_member
    console.log('👥 Configurando políticas para organization_member...')
    
    // Membros podem ver outros membros da mesma organização
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Members can view organization members" ON organization_member
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM organization_member om2
            WHERE om2.organization_id = organization_member.organization_id
            AND om2.profile_id = auth.uid()
            AND om2.status = 'active'
          )
        );
      `
    })

    // Usuário pode ver suas próprias associações
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can view own memberships" ON organization_member
        FOR SELECT USING (profile_id = auth.uid());
      `
    })

    // 5. Políticas para project
    console.log('📋 Configurando políticas para project...')
    
    // Criador pode gerenciar seus projetos
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Project creator can manage" ON project
        FOR ALL USING (created_by_id = auth.uid());
      `
    })

    // Usuário pode ver projetos onde é membro
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can view assigned projects" ON project
        FOR SELECT USING (user_id = auth.uid());
      `
    })

    // 6. Políticas para group
    console.log('👥 Configurando políticas para group...')
    
    // Criador do grupo pode gerenciar
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Group creator can manage" ON group
        FOR ALL USING (created_by_id = auth.uid());
      `
    })

    // Membros do grupo podem ver
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Group members can view" ON group
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM group_members gm
            WHERE gm.group_id = group.id
            AND gm.profile_id = auth.uid()
          )
        );
      `
    })

    // 7. Políticas para link
    console.log('🔗 Configurando políticas para link...')
    
    // Usuário pode gerenciar seus próprios links
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can manage own links" ON link
        FOR ALL USING (profile_id = auth.uid());
      `
    })

    // 8. Políticas para community_connection
    console.log('🤝 Configurando políticas para community_connection...')
    
    // Usuário pode ver suas próprias conexões
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can view own connections" ON community_connection
        FOR SELECT USING (profile_id = auth.uid() OR target_id = auth.uid());
      `
    })

    // Usuário pode gerenciar suas próprias conexões
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can manage own connections" ON community_connection
        FOR ALL USING (profile_id = auth.uid());
      `
    })

    // 9. Políticas para content
    console.log('📚 Configurando políticas para content...')
    
    // Todos podem ver conteúdo ativo
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Anyone can view active content" ON content
        FOR SELECT USING (is_active = true);
      `
    })

    // 10. Políticas para saved_content
    console.log('💾 Configurando políticas para saved_content...')
    
    // Usuário pode gerenciar seu conteúdo salvo
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Users can manage own saved content" ON saved_content
        FOR ALL USING (profile_id = auth.uid());
      `
    })

    // 11. Políticas para agent
    console.log('🤖 Configurando políticas para agent...')
    
    // Apenas admins podem gerenciar agentes
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Admins can manage agents" ON agent
        FOR ALL USING (
          EXISTS (
            SELECT 1 FROM profile 
            WHERE id = auth.uid() 
            AND role IN ('super_admin', 'admin')
          )
        );
      `
    })

    // Todos podem ver agentes ativos
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Anyone can view agents" ON agent
        FOR SELECT USING (true);
      `
    })

    // 12. Políticas para activity
    console.log('📊 Configurando políticas para activity...')
    
    // Membros da organização podem ver atividades
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Organization members can view activities" ON activity
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM organization_member 
            WHERE organization_id = activity.organization_id 
            AND profile_id = auth.uid()
            AND status = 'active'
          )
        );
      `
    })

    // 13. Políticas para address
    console.log('📍 Configurando políticas para address...')
    
    // Membros da organização podem ver endereços
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE POLICY "Organization members can view addresses" ON address
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM organization o
            JOIN organization_member om ON o.id = om.organization_id
            WHERE o.address_id = address.id
            AND om.profile_id = auth.uid()
            AND om.status = 'active'
          )
        );
      `
    })

    console.log('🎉 Todas as políticas de RLS foram configuradas com sucesso!')
    console.log('🔒 As tabelas agora estão protegidas e não mais "Unrestricted"')

  } catch (error) {
    console.error('❌ Erro ao configurar RLS:', error)
    throw error
  }
}

// Executar o script
setupRLSPolicies()
  .then(() => {
    console.log('✅ Configuração de RLS concluída!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Falha na configuração:', error)
    process.exit(1)
  }) 