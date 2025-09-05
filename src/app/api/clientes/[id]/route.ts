import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para atualização
const clienteUpdateSchema = z.object({
  nome: z.string().optional(),
  celular: z.string()
    .min(11, 'Celular deve ter exatamente 11 dígitos')
    .max(11, 'Celular deve ter exatamente 11 dígitos')
    .regex(/^[0-9]{11}$/, 'Celular deve conter apenas números (11 dígitos)')
    .optional(),
  empresaCnpj: z.string()
    .length(14, 'CNPJ deve ter exatamente 14 dígitos')
    .regex(/^[0-9]{14}$/, 'CNPJ deve conter apenas números')
    .optional(),
  saldoCashback: z.number().min(0, 'Saldo deve ser maior ou igual a zero').optional()
})

// GET - Buscar cliente por ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cliente = await prisma.cliente.findUnique({
      where: { id: params.id }
    })

    if (!cliente) {
      return NextResponse.json(
        { success: false, error: 'Cliente não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: cliente
    })
  } catch (error) {
    console.error('Erro ao buscar cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar cliente
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = clienteUpdateSchema.parse(body)

    // Verificar se cliente existe
    const clienteExistente = await prisma.cliente.findUnique({
      where: { id: params.id }
    })

    if (!clienteExistente) {
      return NextResponse.json(
        { success: false, error: 'Cliente não encontrado' },
        { status: 404 }
      )
    }

    // Se está tentando alterar o celular ou empresa, verificar duplicação
    if ((validatedData.celular && validatedData.celular !== clienteExistente.celular) ||
        (validatedData.empresaCnpj && validatedData.empresaCnpj !== clienteExistente.empresaCnpj)) {
      
      const celularParaVerificar = validatedData.celular || clienteExistente.celular
      const empresaCnpjParaVerificar = validatedData.empresaCnpj || clienteExistente.empresaCnpj

      const clienteDuplicado = await prisma.cliente.findUnique({
        where: { 
          celular_empresaCnpj: {
            celular: celularParaVerificar,
            empresaCnpj: empresaCnpjParaVerificar
          }
        }
      })

      if (clienteDuplicado && clienteDuplicado.id !== params.id) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Já existe um cliente com este celular nesta empresa' 
          },
          { status: 409 }
        )
      }
    }

    // Se está alterando a empresa, verificar se ela existe
    if (validatedData.empresaCnpj && validatedData.empresaCnpj !== clienteExistente.empresaCnpj) {
      const empresaExistente = await prisma.empresa.findUnique({
        where: { cnpj: validatedData.empresaCnpj }
      })

      if (!empresaExistente) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Empresa com este CNPJ não encontrada' 
          },
          { status: 404 }
        )
      }
    }

    // Atualizar cliente
    const cliente = await prisma.cliente.update({
      where: { id: params.id },
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: cliente,
      message: 'Cliente atualizado com sucesso'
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

    console.error('Erro ao atualizar cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Excluir cliente
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar se cliente existe
    const clienteExistente = await prisma.cliente.findUnique({
      where: { id: params.id }
    })

    if (!clienteExistente) {
      return NextResponse.json(
        { success: false, error: 'Cliente não encontrado' },
        { status: 404 }
      )
    }

    // Excluir cliente
    await prisma.cliente.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Cliente excluído com sucesso'
    })

  } catch (error) {
    console.error('Erro ao excluir cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}