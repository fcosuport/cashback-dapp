import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para empresa
const empresaSchema = z.object({
  razaoSocial: z.string().min(1, 'Razão social é obrigatória'),
  nomeFantasia: z.string().min(1, 'Nome fantasia é obrigatório'),
  cnpj: z.string()
    .length(14, 'CNPJ deve ter exatamente 14 dígitos')
    .regex(/^[0-9]{14}$/, 'CNPJ deve conter apenas números')
})

// GET - Listar todas as empresas
export async function GET() {
  try {
    const empresas = await prisma.empresa.findMany({
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: empresas,
      total: empresas.length
    })
  } catch (error) {
    console.error('Erro ao buscar empresas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar nova empresa
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = empresaSchema.parse(body)

    // Verificar se CNPJ já existe
    const cnpjExistente = await prisma.empresa.findUnique({
      where: { cnpj: validatedData.cnpj }
    })

    if (cnpjExistente) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Já existe uma empresa com este CNPJ' 
        },
        { status: 409 }
      )
    }

    // Criar empresa
    const empresa = await prisma.empresa.create({
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: empresa,
      message: 'Empresa criada com sucesso'
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Dados inválidos',
          details: error.issues 
        },
        { status: 400 }
      )
    }

    console.error('Erro ao criar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}