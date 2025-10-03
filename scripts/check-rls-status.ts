import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

console.log('🔍 Verificando status do RLS no Supabase...')

async function checkRLSStatus() {
  try {
    // Verificar se RLS está habilitado nas tabelas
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

    console.log('📋 Status do RLS por tabela:')
    console.log('='.repeat(50))

    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from('information_schema.tables')
          .select('table_name, row_security')
          .eq('table_name', table)
          .eq('table_schema', 'public')
          .single()

        if (error) {
          console.log(`❌ ${table}: Erro ao verificar - ${error.message}`)
        } else if (data) {
          const status = data.row_security ? '🔒 Habilitado' : '🔓 Desabilitado'
          console.log(`📊 ${table}: ${status}`)
        } else {
          console.log(`❓ ${table}: Tabela não encontrada`)
        }
      } catch (err) {
        console.log(`❌ ${table}: Erro - ${err}`)
      }
    }

    console.log('\n🔍 Verificando políticas existentes...')
    console.log('='.repeat(50))

    // Verificar políticas existentes
    const { data: policies, error: policiesError } = await supabase
      .from('information_schema.policies')
      .select('schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check')
      .eq('schemaname', 'public')

    if (policiesError) {
      console.log('❌ Erro ao verificar políticas:', policiesError.message)
    } else if (policies && policies.length > 0) {
      console.log(`✅ Encontradas ${policies.length} políticas:`)
      policies.forEach(policy => {
        console.log(`  📋 ${policy.tablename}.${policy.policyname} (${policy.cmd})`)
      })
    } else {
      console.log('⚠️ Nenhuma política encontrada - RLS não configurado')
    }

    console.log('\n💡 Recomendações:')
    console.log('='.repeat(50))
    console.log('1. Se RLS estiver desabilitado, execute: npm run setup:rls')
    console.log('2. Se não houver políticas, execute: npm run setup:rls')
    console.log('3. Verifique se as variáveis de ambiente estão corretas')
    console.log('4. Confirme se o service_role_key tem permissões adequadas')

  } catch (error) {
    console.error('❌ Erro ao verificar RLS:', error)
    throw error
  }
}

// Executar o script
checkRLSStatus()
  .then(() => {
    console.log('\n✅ Verificação concluída!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Falha na verificação:', error)
    process.exit(1)
  }) 