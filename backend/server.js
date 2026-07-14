import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

// Configurar o fuso horário estrito no Node.js
process.env.TZ = 'America/Sao_Paulo';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Dados simulados em memória (iniciados com base no mockData do frontend)
let clients = [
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
    status: "Ativo",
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
  }
];

let invoices = [
  { id: "FAT-1020", clienteId: 2, clienteNome: "Mariana Costa Santos", valor: 149.90, vencimento: "2026-07-05", status: "Vencida", metodo: "Pix / Boleto", linkPix: "00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_mariana_072026" },
  { id: "FAT-1021", clienteId: 1, clienteNome: "Carlos Eduardo Silva", valor: 99.90, vencimento: "2026-07-10", status: "Paga", metodo: "Pix", linkPix: "00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_carlos_072026" },
  { id: "FAT-1018", clienteId: 3, clienteNome: "Supermercado Compre Bem", valor: 599.00, vencimento: "2026-06-15", status: "Paga", metodo: "Boleto", linkPix: "" }
];

let tickets = [
  {
    id: "OS-504",
    clienteId: 2,
    clienteNome: "Mariana Costa Santos",
    tipo: "Sem Conexão (Fibra Rompida?)",
    tecnico: "Jean Silveira (Técnico 1)",
    status: "Aberta",
    data_abertura: "2026-07-13",
    prioridade: "Alta",
    descricao: "Cliente relata perda completa de sinal. ONU acusando LOS vermelho no painel.",
    endereco: "Av. Paulista, 1000 - Bela Vista",
    cto_caixa: "CTO-01_BelaVista",
    fotos: []
  }
];

let networkLogs = [
  { time: "12:00:00", modulo: "Sistema", msg: "API Backend iniciada com fuso horário America/São_Paulo", tipo: "info" }
];

// Helper para log de eventos
const addLog = (modulo, msg, tipo = "info") => {
  const time = new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" });
  networkLogs.unshift({ time, modulo, msg, tipo });
  if (networkLogs.length > 50) networkLogs.pop();
};

// --- ROTAS DA API ---

// 1. Status Geral / Diagnósticos
app.get('/api/status', (req, res) => {
  res.json({
    status: "Online",
    fuso: "America/Sao_Paulo",
    node_version: process.version,
    uptime: process.uptime(),
    db_simulated: true
  });
});

// 2. Logs de Rede
app.get('/api/logs', (req, res) => {
  res.json(networkLogs);
});

// 3. Clientes
app.get('/api/clients', (req, res) => {
  res.json(clients);
});

app.post('/api/clients', (req, res) => {
  const newClient = {
    id: clients.length + 1,
    nome: req.body.nome || "Novo Cliente",
    cpf_cnpj: req.body.cpf_cnpj || "000.000.000-00",
    telefone: req.body.telefone || "(11) 99999-9999",
    email: req.body.email || "contato@email.com",
    endereco: req.body.endereco || "Endereço não especificado",
    cidade: req.body.cidade || "São Paulo - SP",
    plano: req.body.plano || "Fibra 300 Mega",
    valor_plano: req.body.valor_plano || 99.90,
    status: "Pendente",
    pppoe_user: req.body.pppoe_user || `pppoe_${Math.floor(Math.random() * 10000)}`,
    pppoe_pass: req.body.pppoe_pass || "ed123456",
    ip_address: req.body.ip_address || `172.16.10.${Math.floor(Math.random() * 250) + 2}`,
    onu_signal: "-18.5 dBi",
    onu_status: "Online",
    lat: req.body.lat || -23.55052,
    lng: req.body.lng || -46.6333,
    cto_associada: req.body.cto_associada || "CTO-04_Planalto",
    vencimento_dia: req.body.vencimento_dia || 10,
    historico: [{ data: new Date().toISOString().split('T')[0], tipo: "Cadastro", desc: "Cliente cadastrado no sistema", valor: 0, status: "Info" }]
  };

  clients.push(newClient);
  addLog("Cadastro", `Novo cliente cadastrado: ${newClient.nome}`, "success");
  addLog("Mikrotik Borda", `Provisionado novo Secret PPPoE '${newClient.pppoe_user}' no Concentrador Core`, "success");
  res.status(201).json(newClient);
});

// Bloqueio / Desbloqueio de confiança (Fase 2)
app.post('/api/clients/:id/toggle-status', (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // "block", "unblock", "trust"

  const client = clients.find(c => c.id === parseInt(id));
  if (!client) {
    return res.status(404).json({ error: "Cliente não encontrado" });
  }

  if (action === "block") {
    client.status = "Bloqueado";
    client.onu_status = "Offline";
    client.onu_signal = "Sem Sinal";
    addLog("Radius Server", `PPPoE desativado para o usuário ${client.pppoe_user}. Redirecionado para Pool de Inadimplência.`, "error");
  } else if (action === "unblock") {
    client.status = "Ativo";
    client.onu_status = "Online";
    client.onu_signal = "-20.0 dBi";
    addLog("Radius Server", `Sessão restabelecida para o usuário ${client.pppoe_user}. IP liberado.`, "success");
  } else if (action === "trust") {
    client.status = "Ativo";
    client.onu_status = "Online";
    client.onu_signal = "-20.0 dBi";
    client.historico.unshift({
      data: new Date().toISOString().split('T')[0],
      tipo: "Desbloqueio",
      desc: "Desbloqueio em confiança de 48 horas ativado pelo operador.",
      valor: 0,
      status: "Sucesso"
    });
    addLog("Sistema CRM", `Desbloqueio temporário de 48h concedido ao cliente ${client.nome}`, "warning");
  }

  res.json(client);
});

// 4. Faturas & Baixa Webhook (Fase 2)
app.get('/api/invoices', (req, res) => {
  res.json(invoices);
});

app.post('/api/invoices/:id/pay', (req, res) => {
  const { id } = req.params;
  const invoice = invoices.find(inv => inv.id === id);
  if (!invoice) {
    return res.status(404).json({ error: "Fatura não encontrada" });
  }

  invoice.status = "Paga";
  invoice.paga_em = new Date().toISOString();

  // Se o cliente associado estiver bloqueado ou pendente, vamos reativar automaticamente
  const client = clients.find(c => c.id === invoice.clienteId);
  if (client) {
    client.status = "Ativo";
    client.onu_status = "Online";
    client.onu_signal = "-19.1 dBi";
    client.historico.unshift({
      data: new Date().toISOString().split('T')[0],
      tipo: "Pagamento",
      desc: `Fatura ${invoice.id} liquidada via Pix Dinâmico / Webhook de Baixa`,
      valor: invoice.valor,
      status: "Pago"
    });
  }

  addLog("Banco Integrado", `Baixa automática recebida via Webhook para a fatura ${invoice.id} (${invoice.clienteNome})`, "success");
  addLog("Mikrotik Borda", `Removido do Address-List de Bloqueados: PPPoE '${client?.pppoe_user}' liberado.`, "success");

  res.json({ invoice, client });
});

// 5. Ordens de Serviço (O.S.)
app.get('/api/tickets', (req, res) => {
  res.json(tickets);
});

app.post('/api/tickets', (req, res) => {
  const newOS = {
    id: `OS-${Math.floor(Math.random() * 900) + 100}`,
    clienteId: req.body.clienteId,
    clienteNome: req.body.clienteNome || "Assinante",
    tipo: req.body.tipo || "Manutenção Geral",
    tecnico: req.body.tecnico || "Técnico de Plantão",
    status: "Aberta",
    data_abertura: new Date().toISOString().split('T')[0],
    prioridade: req.body.prioridade || "Média",
    descricao: req.body.descricao || "Sem observações",
    endereco: req.body.endereco || "Rua do Cliente",
    cto_caixa: req.body.cto_caixa || "CTO-Local",
    fotos: []
  };

  tickets.unshift(newOS);
  addLog("Suporte Técnico", `Nova O.S. de ${newOS.tipo} aberta para ${newOS.clienteNome}`, "info");
  res.status(201).json(newOS);
});

app.post('/api/tickets/:id/resolve', (req, res) => {
  const { id } = req.params;
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ordem de serviço não encontrada" });
  }

  ticket.status = "Concluída";
  ticket.data_conclusao = new Date().toISOString().split('T')[0];

  addLog("Suporte Técnico", `O.S. ${ticket.id} concluída com sucesso pelo técnico ${ticket.tecnico}`, "success");
  res.json(ticket);
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`[ED-CRM Backend] Rodando com sucesso na porta ${PORT}`);
});
