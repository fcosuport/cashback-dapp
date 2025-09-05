import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para atualização
const empresaUpdateSchema = z.object({
  razaoSocial: z.string().min(1, 'Razão social é obrigatória').optional(),
  nomeFantasia: z.string().min(1, 'Nome fantasia é obrigatório').optional()
})

// GET - Buscar empresa por ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const empresa = await prisma.empresa.findUnique({
      where: { id: params.id }
    })

    if (!empresa) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: empresa
    })
  } catch (error) {
    console.error('Erro ao buscar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar empresa
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = empresaUpdateSchema.parse(body)

    // Verificar se empresa existe
    const empresaExistente = await prisma.empresa.findUnique({
      where: { id: params.id }
    })

    if (!empresaExistente) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    // Atualizar empresa
    const empresa = await prisma.empresa.update({
      where: { id: params.id },
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: empresa,
      message: 'Empresa atualizada com sucesso'
    })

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

    console.error('Erro ao atualizar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Excluir empresa
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar se empresa existe
    const empresaExistente = await prisma.empresa.findUnique({
      where: { id: params.id }
    })

    if (!empresaExistente) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    // Excluir empresa
    await prisma.empresa.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Empresa excluída com sucesso'
    })

  } catch (error) {
    console.error('Erro ao excluir empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}