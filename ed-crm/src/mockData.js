// Mock Data em Português para o CRM da ED Soluções (Provedor de Internet - ISP)

export const initialClients = [
  {
    id: 1,
    nome: "Carlos Eduardo Silva",
    cpf_cnpj: "123.456.789-00",
    telefone: "(11) 98765-4321",
    email: "carlos.silva@email.com",
    endereco: "Rua das Oliveiras, 150 - Jardim Planalto",
    cidade: "São Paulo - SP",
    plano: "Fibra 300 Mega",
    valor_plano: 99.90,
    status: "Ativo", // Ativo, Bloqueado, Pendente
    pppoe_user: "carlos_ed_solucoes",
    pppoe_pass: "ed123456",
    ip_address: "172.16.10.45",
    onu_signal: "-19.5 dBm",
    onu_status: "Online",
    lat: -23.550520,
    lng: -46.633308,
    cto_associada: "CTO-04_Planalto",
    vencimento_dia: 10,
    historico: [
      { data: "2026-07-10", tipo: "Pagamento", desc: "Fatura de Julho paga automaticamente via Pix", valor: 99.90, status: "Pago" },
      { data: "2026-06-10", tipo: "Pagamento", desc: "Fatura de Junho paga automaticamente via Pix", valor: 99.90, status: "Pago" }
    ]
  },
  {
    id: 2,
    nome: "Mariana Costa Santos",
    cpf_cnpj: "987.654.321-11",
    telefone: "(11) 99887-7665",
    email: "mariana.santos@gmail.com",
    endereco: "Av. Paulista, 1000 - Bela Vista",
    cidade: "São Paulo - SP",
    plano: "Fibra 500 Mega + TV",
    valor_plano: 149.90,
    status: "Bloqueado",
    pppoe_user: "mariana_santos",
    pppoe_pass: "fibra789",
    ip_address: "172.16.12.12",
    onu_signal: "Sem Sinal",
    onu_status: "Offline",
    lat: -23.561520,
    lng: -46.655308,
    cto_associada: "CTO-01_BelaVista",
    vencimento_dia: 5,
    historico: [
      { data: "2026-07-05", tipo: "Cobrança", desc: "Fatura de Julho - Vencida há 8 dias (Bloqueio Automático)", valor: 149.90, status: "Pendente" },
      { data: "2026-06-05", tipo: "Pagamento", desc: "Fatura de Junho paga", valor: 149.90, status: "Pago" }
    ]
  },
  {
    id: 3,
    nome: "Supermercado Compre Bem",
    cpf_cnpj: "12.345.678/0001-99",
    telefone: "(11) 3344-5566",
    email: "financeiro@comprebem.com.br",
    endereco: "Rua do Comércio, 450 - Centro",
    cidade: "São Paulo - SP",
    plano: "Fibra Dedicado 100 Mega",
    valor_plano: 599.00,
    status: "Ativo",
    pppoe_user: "compre_bem_dedicado",
    pppoe_pass: "corp_edsol",
    ip_address: "187.55.120.4",
    onu_signal: "-16.2 dBm",
    onu_status: "Online",
    lat: -23.543520,
    lng: -46.621308,
    cto_associada: "CTO-02_Centro",
    vencimento_dia: 15,
    historico: [
      { data: "2026-06-15", tipo: "Pagamento", desc: "Fatura de Junho paga via Boleto", valor: 599.00, status: "Pago" }
    ]
  },
  {
    id: 4,
    nome: "Lucas Oliveira Martins",
    cpf_cnpj: "456.789.012-34",
    telefone: "(11) 97766-5544",
    email: "lucas.martins@outlook.com",
    endereco: "Alameda Lorena, 88 - Jardins",
    cidade: "São Paulo - SP",
    plano: "Fibra 300 Mega",
    valor_plano: 99.90,
    status: "Pendente",
    pppoe_user: "lucas_lorena",
    pppoe_pass: "lucas88",
    ip_address: "172.16.10.111",
    onu_signal: "-22.1 dBm",
    onu_status: "Online",
    lat: -23.568520,
    lng: -46.663308,
    cto_associada: "CTO-05_Lorena",
    vencimento_dia: 12,
    historico: [
      { data: "2026-07-12", tipo: "Cobrança", desc: "Fatura de Julho gerada e aguardando Pix/Boleto", valor: 99.90, status: "Pendente" }
    ]
  }
];

export const mockPlans = [
  { id: "p1", nome: "Fibra 300 Mega", velocidade: "300 Mbps", valor: 99.90, tecnologia: "FTTH" },
  { id: "p2", nome: "Fibra 500 Mega + TV", velocidade: "500 Mbps", valor: 149.90, tecnologia: "FTTH" },
  { id: "p3", nome: "Fibra 1 Giga Ultra", velocidade: "1000 Mbps", valor: 249.90, tecnologia: "FTTH" },
  { id: "p4", nome: "Fibra Dedicado 100 Mega", velocidade: "100 Mbps (Simétrico)", valor: 599.00, tecnologia: "Dedicado / Rádio Licenciado" }
];

export const mockInvoices = [
  { id: "FAT-1020", clienteId: 2, clienteNome: "Mariana Costa Santos", valor: 149.90, vencimento: "2026-07-05", status: "Vencida", metodo: "Pix / Boleto", linkPix: "00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_mariana_072026" },
  { id: "FAT-1021", clienteId: 1, clienteNome: "Carlos Eduardo Silva", valor: 99.90, vencimento: "2026-07-10", status: "Paga", metodo: "Pix", linkPix: "00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_carlos_072026" },
  { id: "FAT-1022", clienteId: 4, clienteNome: "Lucas Oliveira Martins", valor: 99.90, vencimento: "2026-07-12", status: "Pendente", metodo: "Boleto", linkPix: "00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_lucas_072026" },
  { id: "FAT-1018", clienteId: 3, clienteNome: "Supermercado Compre Bem", valor: 599.00, vencimento: "2026-06-15", status: "Paga", metodo: "Boleto", linkPix: "" }
];

export const mockOS = [
  {
    id: "OS-504",
    clienteId: 2,
    clienteNome: "Mariana Costa Santos",
    tipo: "Sem Conexão (Fibra Rompida?)",
    tecnico: "Jean Silveira (Técnico 1)",
    status: "Aberta", // Aberta, Em Andamento, Concluída
    data_abertura: "2026-07-13",
    prioridade: "Alta",
    descricao: "Cliente relata perda completa de sinal. ONU acusando LOS vermelho no painel.",
    endereco: "Av. Paulista, 1000 - Bela Vista",
    cto_caixa: "CTO-01_BelaVista",
    fotos: []
  },
  {
    id: "OS-502",
    clienteId: 1,
    clienteNome: "Carlos Eduardo Silva",
    tipo: "Instalação Nova FTTH",
    tecnico: "Rodrigo Alencar (Técnico 2)",
    status: "Concluída",
    data_abertura: "2026-07-09",
    data_conclusao: "2026-07-10",
    prioridade: "Média",
    descricao: "Nova instalação de 300 Mega. Instalado ONU Fiberhome + Roteador Dual Band.",
    endereco: "Ria das Oliveiras, 150 - Jardim Planalto",
    cto_caixa: "CTO-04_Planalto",
    fotos: ["https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500&auto=format&fit=crop&q=60"]
  }
];

export const mockNetworkLogs = [
  { time: "23:45:12", modulo: "Mikrotik Borda", msg: "Keep-alive recebido do concentrador PPPoE-Core01", tipo: "info" },
  { time: "23:42:05", modulo: "Radius Server", msg: "Autenticação bem sucedida: 'compre_bem_dedicado' via IP 187.55.120.4", tipo: "success" },
  { time: "23:40:00", modulo: "n8n Cron Job", msg: "Verificação de faturas vencidas concluída. 1 cliente sinalizado para bloqueio.", tipo: "warning" },
  { time: "23:35:10", modulo: "Evolution API", msg: "Mensagem de aviso de vencimento enviada para Carlos Eduardo (WhatsApp)", tipo: "success" },
  { time: "23:22:15", modulo: "Mikrotik Borda", msg: "Tentativa de login PPPoE rejeitada para 'mariana_santos' - Pool Inadimplente ativado", tipo: "error" }
];

export const mockCTOs = [
  { id: "CTO-01_BelaVista", nome: "CTO-01 Bela Vista", totalPortas: 16, portasDisponiveis: 5, lat: -23.560520, lng: -46.654308 },
  { id: "CTO-02_Centro", nome: "CTO-02 Centro", totalPortas: 16, portasDisponiveis: 1, lat: -23.542520, lng: -46.620308 },
  { id: "CTO-04_Planalto", nome: "CTO-04 Planalto", totalPortas: 16, portasDisponiveis: 8, lat: -23.551520, lng: -46.634308 },
  { id: "CTO-05_Lorena", nome: "CTO-05 Lorena", totalPortas: 8, portasDisponiveis: 3, lat: -23.567520, lng: -46.662308 }
];
