import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para atualização
const vendaUpdateSchema = z.object({
  numeroVenda: z.string().min(1, 'Número da venda é obrigatório').optional(),
  dataVenda: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Data deve estar no formato ISO válido'
  }).optional(),
  valorVenda: z.number().min(0.01, 'Valor da venda deve ser maior que zero').optional(),
  valorCashback: z.number().min(0, 'Valor do cashback deve ser maior ou igual a zero').optional(),
  cashbackUsado: z.number().min(0, 'Valor do cashback usado deve ser maior ou igual a zero').optional()
})

// GET - Buscar venda por ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const venda = await prisma.venda.findUnique({
      where: { id: params.id },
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

    if (!venda) {
      return NextResponse.json(
        { success: false, error: 'Venda não encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: venda
    })
  } catch (error) {
    console.error('Erro ao buscar venda:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar venda
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = vendaUpdateSchema.parse(body)

    // Verificar se venda existe
    const vendaExistente = await prisma.venda.findUnique({
      where: { id: params.id }
    })

    if (!vendaExistente) {
      return NextResponse.json(
        { success: false, error: 'Venda não encontrada' },
        { status: 404 }
      )
    }

    // Se está alterando o número da venda, verificar se não existe outro na mesma empresa
    if (validatedData.numeroVenda && validatedData.numeroVenda !== vendaExistente.numeroVenda) {
      const numeroExistente = await prisma.venda.findUnique({
        where: { 
          numeroVenda_empresaCnpj: {
            numeroVenda: validatedData.numeroVenda,
            empresaCnpj: vendaExistente.empresaCnpj
          }
        }
      })

      if (numeroExistente) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Já existe uma venda com este número nesta empresa' 
          },
          { status: 409 }
        )
      }
    }

    // Preparar dados para atualização
    const dadosAtualizacao: any = { ...validatedData }
    if (validatedData.dataVenda) {
      dadosAtualizacao.dataVenda = new Date(validatedData.dataVenda)
    }

    // Se está alterando o valor do cashback ou cashback usado, atualizar o saldo do cliente
    let vendaAtualizada
    const cashbackChanged = validatedData.valorCashback !== undefined && validatedData.valorCashback !== vendaExistente.valorCashback.toNumber()
    const cashbackUsadoChanged = validatedData.cashbackUsado !== undefined && validatedData.cashbackUsado !== vendaExistente.cashbackUsado.toNumber()
    
    if (cashbackChanged || cashbackUsadoChanged) {
      
      // Calcular diferença no saldo
      const valorCashbackNovo = validatedData.valorCashback ?? vendaExistente.valorCashback.toNumber()
      const cashbackUsadoNovo = validatedData.cashbackUsado ?? vendaExistente.cashbackUsado.toNumber()
      
      const saldoAnterior = vendaExistente.valorCashback.toNumber() - vendaExistente.cashbackUsado.toNumber()
      const saldoNovo = valorCashbackNovo - cashbackUsadoNovo
      const diferencaSaldo = saldoNovo - saldoAnterior
      
      vendaAtualizada = await prisma.$transaction(async (tx) => {
        // Atualizar a venda
        const venda = await tx.venda.update({
          where: { id: params.id },
          data: dadosAtualizacao,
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

        // Ajustar saldo do cliente
        await tx.cliente.update({
          where: {
            celular_empresaCnpj: {
              celular: vendaExistente.clienteCelular,
              empresaCnpj: vendaExistente.empresaCnpj
            }
          },
          data: {
            saldoCashback: {
              increment: diferencaSaldo
            }
          }
        })

        return venda
      })
    } else {
      // Atualizar apenas a venda
      vendaAtualizada = await prisma.venda.update({
        where: { id: params.id },
        data: dadosAtualizacao,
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
    }

    return NextResponse.json({
      success: true,
      data: vendaAtualizada,
      message: 'Venda atualizada com sucesso'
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

    console.error('Erro ao atualizar venda:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Excluir venda
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar se venda existe
    const vendaExistente = await prisma.venda.findUnique({
      where: { id: params.id }
    })

    if (!vendaExistente) {
      return NextResponse.json(
        { success: false, error: 'Venda não encontrada' },
        { status: 404 }
      )
    }

    // Excluir venda e ajustar saldo do cliente
    await prisma.$transaction(async (tx) => {
      // Excluir a venda
      await tx.venda.delete({
        where: { id: params.id }
      })

      // Subtrair o cashback líquido do saldo do cliente (ganho - usado)
      const cashbackLiquido = vendaExistente.valorCashback.toNumber() - vendaExistente.cashbackUsado.toNumber()
      
      await tx.cliente.update({
        where: {
          celular_empresaCnpj: {
            celular: vendaExistente.clienteCelular,
            empresaCnpj: vendaExistente.empresaCnpj
          }
        },
        data: {
          saldoCashback: {
            decrement: cashbackLiquido
          }
        }
      })
    })

    return NextResponse.json({
      success: true,
      message: 'Venda excluída com sucesso e saldo ajustado'
    })

  } catch (error) {
    console.error('Erro ao excluir venda:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}