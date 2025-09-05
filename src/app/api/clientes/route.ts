import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para cliente
const clienteSchema = z.object({
  nome: z.string().optional(),
  celular: z.string()
    .min(11, 'Celular deve ter exatamente 11 dígitos')
    .max(11, 'Celular deve ter exatamente 11 dígitos')
    .regex(/^[0-9]{11}$/, 'Celular deve conter apenas números (11 dígitos)'),
  empresaCnpj: z.string()
    .length(14, 'CNPJ deve ter exatamente 14 dígitos')
    .regex(/^[0-9]{14}$/, 'CNPJ deve conter apenas números'),
  saldoCashback: z.number().min(0, 'Saldo deve ser maior ou igual a zero').optional()
})

// GET - Listar todos os clientes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const empresaCnpj = searchParams.get('empresaCnpj')
    const celular = searchParams.get('celular')
    
    // Se buscar por CNPJ e celular específicos (cliente único)
    if (empresaCnpj && celular) {
      const cliente = await prisma.cliente.findUnique({
        where: { 
          celular_empresaCnpj: {
            celular: celular,
            empresaCnpj: empresaCnpj
          }
        },
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              cnpj: true
            }
          }
        }
      })
      
      return NextResponse.json({
        success: true,
        data: cliente,
        found: !!cliente
      })
    }
    
    // Se buscar apenas por celular (pode retornar múltiplos - mesmo celular em empresas diferentes)
    if (celular && !empresaCnpj) {
      const clientes = await prisma.cliente.findMany({
        where: { celular: celular },
        include: {
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              cnpj: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
      
      return NextResponse.json({
        success: true,
        data: clientes,
        total: clientes.length,
        message: clientes.length > 0 ? `Encontrado(s) ${clientes.length} cliente(s) com este celular` : 'Nenhum cliente encontrado com este celular'
      })
    }
    
    // Filtrar por empresa se especificada
    const whereClause = empresaCnpj ? { empresaCnpj } : {}

    // Listar clientes com informações da empresa
    const clientes = await prisma.cliente.findMany({
      where: whereClause,
      include: {
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            cnpj: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: clientes,
      total: clientes.length
    })
  } catch (error) {
    console.error('Erro ao buscar clientes:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar novo cliente
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = clienteSchema.parse(body)

    // Verificar se a empresa existe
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

    // Verificar se já existe cliente com este celular nesta empresa
    const clienteExistente = await prisma.cliente.findUnique({
      where: { 
        celular_empresaCnpj: {
          celular: validatedData.celular,
          empresaCnpj: validatedData.empresaCnpj
        }
      }
    })

    if (clienteExistente) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Já existe um cliente com este celular nesta empresa' 
        },
        { status: 409 }
      )
    }

    // Criar cliente
    const cliente = await prisma.cliente.create({
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: cliente,
      message: 'Cliente criado com sucesso'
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

    console.error('Erro ao criar cliente:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}