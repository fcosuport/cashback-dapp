import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para venda
const vendaSchema = z.object({
  numeroVenda: z.string().min(1, 'Número da venda é obrigatório'),
  dataVenda: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data deve estar no formato ISO válido'
  }).optional(),
  valorVenda: z.number().min(0.01, 'Valor da venda deve ser maior que zero'),
  valorCashback: z.number().min(0, 'Valor do cashback deve ser maior ou igual a zero'),
  cashbackUsado: z.number().min(0, 'Valor do cashback usado deve ser maior ou igual a zero').optional(),
  clienteCelular: z.string()
    .length(11, 'Celular deve ter exatamente 11 dígitos')
    .regex(/^[0-9]{11}$/, 'Celular deve conter apenas números'),
  empresaCnpj: z.string()
    .length(14, 'CNPJ deve ter exatamente 14 dígitos')
    .regex(/^[0-9]{14}$/, 'CNPJ deve conter apenas números')
})

// GET - Listar vendas com filtros
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const empresaCnpj = searchParams.get('empresaCnpj')
    const clienteCelular = searchParams.get('clienteCelular')
    const numeroVenda = searchParams.get('numeroVenda')
    
    // Construir filtros dinamicamente
    const whereClause: any = {}
    
    if (empresaCnpj) {
      whereClause.empresaCnpj = empresaCnpj
    }
    
    if (clienteCelular) {
      whereClause.clienteCelular = clienteCelular
    }
    
    if (numeroVenda) {
      whereClause.numeroVenda = numeroVenda
    }
    
    // Se buscar por número da venda e empresa (venda específica)
    if (numeroVenda && empresaCnpj) {
      const venda = await prisma.venda.findUnique({
        where: { 
          numeroVenda_empresaCnpj: {
            numeroVenda: numeroVenda,
            empresaCnpj: empresaCnpj
          }
        },
        include: {
          cliente: {
            select: {
              id: true,
              nome: true,
              celular: true,
              saldoCashback: true
            }
          },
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
        data: venda,
        found: !!venda
      })
    }

    // Listar vendas com filtros
    const vendas = await prisma.venda.findMany({
      where: whereClause,
      include: {
        cliente: {
          select: {
            id: true,
            nome: true,
            celular: true,
            saldoCashback: true
          }
        },
        empresa: {
          select: {
            id: true,
            nomeFantasia: true,
            cnpj: true
          }
        }
      },
      orderBy: { dataVenda: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: vendas,
      total: vendas.length
    })
  } catch (error) {
    console.error('Erro ao buscar vendas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar nova venda
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = vendaSchema.parse(body)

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

    // Verificar se o cliente existe nesta empresa
    const clienteExistente = await prisma.cliente.findUnique({
      where: { 
        celular_empresaCnpj: {
          celular: validatedData.clienteCelular,
          empresaCnpj: validatedData.empresaCnpj
        }
      }
    })

    if (!clienteExistente) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Cliente não encontrado nesta empresa' 
        },
        { status: 404 }
      )
    }

    // Verificar se o cliente tem saldo suficiente se estiver usando cashback
    const cashbackUsado = validatedData.cashbackUsado || 0
    if (cashbackUsado > 0) {
      if (clienteExistente.saldoCashback.toNumber() < cashbackUsado) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Cliente possui apenas R$ ${clienteExistente.saldoCashback.toFixed(2)} de cashback disponível` 
          },
          { status: 400 }
        )
      }
    }

    // Verificar se número da venda já existe nesta empresa
    const vendaExistente = await prisma.venda.findUnique({
      where: { 
        numeroVenda_empresaCnpj: {
          numeroVenda: validatedData.numeroVenda,
          empresaCnpj: validatedData.empresaCnpj
        }
      }
    })

    if (vendaExistente) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Já existe uma venda com este número nesta empresa' 
        },
        { status: 409 }
      )
    }

    // Preparar dados para criação
    const dadosVenda = {
      numeroVenda: validatedData.numeroVenda,
      valorVenda: validatedData.valorVenda,
      valorCashback: validatedData.valorCashback,
      cashbackUsado: validatedData.cashbackUsado || 0,
      clienteCelular: validatedData.clienteCelular,
      empresaCnpj: validatedData.empresaCnpj,
      dataVenda: validatedData.dataVenda ? new Date(validatedData.dataVenda) : new Date()
    }

    // Criar venda e atualizar saldo do cliente em uma transação
    const resultado = await prisma.$transaction(async (tx) => {
      // Criar a venda
      const novaVenda = await tx.venda.create({
        data: dadosVenda,
        include: {
          cliente: {
            select: {
              id: true,
              nome: true,
              celular: true,
              saldoCashback: true
            }
          },
          empresa: {
            select: {
              id: true,
              nomeFantasia: true,
              cnpj: true
            }
          }
        }
      })

      // Calcular ajuste no saldo: -cashbackUsado + valorCashback
      const cashbackUsado = validatedData.cashbackUsado || 0
      const ajusteSaldo = validatedData.valorCashback - cashbackUsado

      // Atualizar saldo do cliente
      const clienteAtualizado = await tx.cliente.update({
        where: {
          celular_empresaCnpj: {
            celular: validatedData.clienteCelular,
            empresaCnpj: validatedData.empresaCnpj
          }
        },
        data: {
          saldoCashback: {
            increment: ajusteSaldo
          }
        }
      })

      return {
        venda: novaVenda,
        saldoAnterior: clienteExistente.saldoCashback.toNumber(),
        saldoAtual: clienteAtualizado.saldoCashback.toNumber(),
        cashbackUsado: cashbackUsado,
        cashbackGanho: validatedData.valorCashback
      }
    })

    return NextResponse.json({
      success: true,
      data: resultado.venda,
      saldoInfo: {
        anterior: resultado.saldoAnterior,
        atual: resultado.saldoAtual,
        cashbackUsado: resultado.cashbackUsado,
        cashbackGanho: resultado.cashbackGanho,
        ajuste: resultado.saldoAtual - resultado.saldoAnterior
      },
      message: 'Venda registrada com sucesso e saldo atualizado'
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

    console.error('Erro ao criar venda:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}