import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateTitles() {
  try {
    console.log('🔄 Migrando títulos do campo context para o campo title...')

    // Buscar todas as threads que não têm title mas têm context
    const threads = await prisma.thread.findMany({
      where: {
        title: null,
        context: {
          not: null
        }
      },
      select: {
        id: true,
        title: true,
        context: true,
        createdAt: true,
      }
    })

    console.log(`📊 Encontradas ${threads.length} threads para migrar`)

    let migratedCount = 0
    let skippedCount = 0

    for (const thread of threads) {
      try {
        // Tentar extrair o título do context
        let title = 'Nova conversa' // título padrão
        
        if (thread.context) {
          try {
            const context = JSON.parse(thread.context)
            if (context.title) {
              title = context.title
            }
          } catch (parseError) {
            console.log(`⚠️ Erro ao fazer parse do context da thread ${thread.id}:`, parseError)
          }
        }

        // Atualizar a thread com o título extraído
        await prisma.thread.update({
          where: { id: thread.id },
          data: { title }
        })

        console.log(`✅ Migrada thread ${thread.id}: "${title}"`)
        migratedCount++
      } catch (error) {
        console.error(`❌ Erro ao migrar thread ${thread.id}:`, error)
        skippedCount++
      }
    }

    console.log('\n📈 Resumo da migração:')
    console.log(`✅ Threads migradas: ${migratedCount}`)
    console.log(`⚠️ Threads com erro: ${skippedCount}`)
    console.log(`📊 Total processado: ${threads.length}`)

    // Verificar threads que já têm title
    const threadsWithTitle = await prisma.thread.findMany({
      where: {
        title: {
          not: null
        }
      },
      select: {
        id: true,
        title: true,
        context: true,
      }
    })

    console.log(`\n📋 Threads com título definido: ${threadsWithTitle.length}`)
    
    if (threadsWithTitle.length > 0) {
      console.log('\n📝 Exemplos de threads com título:')
      threadsWithTitle.slice(0, 5).forEach(thread => {
        console.log(`  - ${thread.id}: "${thread.title}"`)
      })
    }

    console.log('\n🎉 Migração concluída!')
  } catch (error) {
    console.error('❌ Erro durante a migração:', error)
  } finally {
    await prisma.$disconnect()
  }
}

migrateTitles()
