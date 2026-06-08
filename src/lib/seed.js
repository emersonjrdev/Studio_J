// Dados de demonstração usados quando o Supabase NÃO está configurado.
// Servem para que o sistema rode imediatamente, sem backend.

import { addDays, format } from 'date-fns'

const today = new Date()
const iso = (d) => format(d, 'yyyy-MM-dd')
const isoT = (d, hhmm) => `${iso(d)}T${hhmm}:00`

// Aniversário de hoje (mês-dia) para demonstrar o alerta
const aniversarioHoje = format(today, 'yyyy-MM-dd').replace(
  /^\d{4}/,
  '1995',
)

export function buildSeed() {
  return {
    users: [
      {
        id: 'u-admin',
        email: 'juliana@studioj.com',
        nome: 'Juliana',
        role: 'admin',
        ativo: true,
        comissao: 0.5,
      },
      {
        id: 'u-recep',
        email: 'recepcao@studioj.com',
        nome: 'Recepção',
        role: 'recepcionista',
        ativo: true,
        comissao: 0.3,
      },
      {
        id: 'u-maria',
        email: 'maria@studioj.com',
        nome: 'Maria',
        role: 'recepcionista',
        ativo: true,
        comissao: 0.4,
      },
    ],
    clientes: [
      {
        id: 'c-1',
        nome: 'Ana Clara Souza',
        telefone: '85 98888-1010',
        foto_url: '',
        observacoes: 'Alérgica a amônia. Prefere tons acobreados.',
        data_aniversario: aniversarioHoje,
        proximo_agendamento: isoT(addDays(today, 7), '10:00'),
        created_at: iso(addDays(today, -120)),
      },
      {
        id: 'c-2',
        nome: 'Beatriz Lima',
        telefone: '85 99777-2020',
        foto_url: '',
        observacoes: 'Último procedimento: progressiva. Cabelo sensível.',
        data_aniversario: '1990-03-15',
        proximo_agendamento: '',
        created_at: iso(addDays(today, -60)),
      },
      {
        id: 'c-3',
        nome: 'Carla Mendes',
        telefone: '85 98123-3030',
        foto_url: '',
        observacoes: 'Cliente fiel — manutenção de luzes a cada 30 dias.',
        data_aniversario: '1988-11-02',
        proximo_agendamento: isoT(addDays(today, 2), '14:30'),
        created_at: iso(addDays(today, -200)),
      },
    ],
    atendimentos: [
      {
        id: 'a-1',
        cliente_id: 'c-1',
        funcionaria_id: 'u-maria',
        servico: 'Corte + Escova',
        data: iso(addDays(today, -30)),
        valor: 120,
        observacoes: 'Cliente adorou o resultado.',
        status: 'concluido',
      },
      {
        id: 'a-2',
        cliente_id: 'c-3',
        funcionaria_id: 'u-admin',
        servico: 'Luzes',
        data: iso(addDays(today, -28)),
        valor: 350,
        observacoes: '',
        status: 'concluido',
      },
    ],
    agendamentos: [
      {
        id: 'ag-1',
        cliente_id: 'c-1',
        funcionaria_id: 'u-maria',
        servico: 'Corte + Hidratação',
        data_hora: isoT(today, '10:00'),
        status: 'confirmado',
        created_by: 'u-recep',
      },
      {
        id: 'ag-2',
        cliente_id: 'c-3',
        funcionaria_id: 'u-admin',
        servico: 'Manutenção de Luzes',
        data_hora: isoT(today, '14:30'),
        status: 'agendado',
        created_by: 'u-recep',
      },
      {
        id: 'ag-3',
        cliente_id: 'c-2',
        funcionaria_id: 'u-maria',
        servico: 'Progressiva',
        data_hora: isoT(addDays(today, 1), '09:00'),
        status: 'agendado',
        created_by: 'u-recep',
      },
    ],
    estoque_uso: [
      {
        id: 'eu-1',
        nome: 'Pó descolorante',
        categoria: 'Química',
        quantidade: 300,
        unidade: 'g',
        nivel_minimo: 500,
        fornecedor: 'Beauty Dist.',
        updated_at: iso(today),
      },
      {
        id: 'eu-2',
        nome: 'Água oxigenada 30vol',
        categoria: 'Química',
        quantidade: 1500,
        unidade: 'ml',
        nivel_minimo: 1000,
        fornecedor: 'Beauty Dist.',
        updated_at: iso(today),
      },
      {
        id: 'eu-3',
        nome: 'Máscara de hidratação',
        categoria: 'Tratamento',
        quantidade: 200,
        unidade: 'ml',
        nivel_minimo: 400,
        fornecedor: 'Cosmézzo',
        updated_at: iso(today),
      },
    ],
    estoque_loja: [
      {
        id: 'el-1',
        nome: 'Brinco argola dourado',
        categoria: 'Bijuteria',
        foto_url: '',
        preco_custo: 8,
        preco_venda: 25,
        quantidade: 12,
        created_at: iso(addDays(today, -40)),
      },
      {
        id: 'el-2',
        nome: 'Óleo capilar reparador',
        categoria: 'Cosmético',
        foto_url: '',
        preco_custo: 18,
        preco_venda: 45,
        quantidade: 8,
        created_at: iso(addDays(today, -20)),
      },
      {
        id: 'el-3',
        nome: 'Colar prata coração',
        categoria: 'Bijuteria',
        foto_url: '',
        preco_custo: 15,
        preco_venda: 39,
        quantidade: 5,
        created_at: iso(addDays(today, -10)),
      },
    ],
    vendas_loja: [
      {
        id: 'v-1',
        produto_id: 'el-1',
        quantidade: 2,
        valor_total: 50,
        funcionaria_id: 'u-recep',
        created_at: iso(addDays(today, -3)),
      },
      {
        id: 'v-2',
        produto_id: 'el-2',
        quantidade: 1,
        valor_total: 45,
        funcionaria_id: 'u-maria',
        created_at: iso(today),
      },
    ],
    transacoes: [
      {
        id: 't-1',
        tipo: 'entrada',
        descricao: 'Corte + Escova — Ana Clara',
        valor: 120,
        categoria: 'servico',
        referencia_id: 'a-1',
        created_at: iso(today),
      },
      {
        id: 't-2',
        tipo: 'entrada',
        descricao: 'Venda — Óleo capilar',
        valor: 45,
        categoria: 'produto',
        referencia_id: 'v-2',
        created_at: iso(today),
      },
      {
        id: 't-3',
        tipo: 'saida',
        descricao: 'Compra de insumos',
        valor: 80,
        categoria: 'despesa',
        referencia_id: '',
        created_at: iso(today),
      },
    ],
  }
}
