import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  DollarSign,
  Wrench,
  Network,
  Activity,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MapPin,
  Clock,
  Zap,
  Phone,
  Mail,
  ShieldAlert,
  Wifi,
  Sliders,
  Send,
  Lock,
  Unlock,
  FileText,
  RefreshCw,
  Eye,
  Camera,
  Signal,
  Radio,
  Server
} from 'lucide-react';
import {
  initialClients,
  mockPlans,
  mockInvoices,
  mockOS,
  mockNetworkLogs,
  mockCTOs
} from './mockData';

const API_BASE_URL = 'http://localhost:3001/api';

function App() {
  // Navigation state
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, clientes, financeiro, chamados, rede

  // Connection Indicator
  const [apiOnline, setApiOnline] = useState(false);

  // Core Data state
  const [clients, setClients] = useState(initialClients);
  const [invoices, setInvoices] = useState(mockInvoices);
  const [tickets, setTickets] = useState(mockOS);
  const [logs, setLogs] = useState(mockNetworkLogs);

  // Modal / Form States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [selectedClient, setSelectedClient] = useState(null);
  const [showAddClient, setShowAddClient] = useState(false);
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [webhookMessage, setWebhookMessage] = useState(null);

  // New Client Form State
  const [newClient, setNewClient] = useState({
    nome: '',
    cpf_cnpj: '',
    telefone: '',
    email: '',
    endereco: '',
    cidade: 'São Paulo - SP',
    plano: 'Fibra 300 Mega',
    vencimento_dia: 10,
    lat: -23.550520,
    lng: -46.633308,
    cto_associada: 'CTO-04_Planalto',
  });

  // New Ticket Form State
  const [newTicket, setNewTicket] = useState({
    clienteId: '',
    tipo: 'Sem Conexão (Fibra Rompida?)',
    tecnico: 'Jean Silveira (Técnico 1)',
    prioridade: 'Alta',
    descricao: '',
  });

  // Query API on Mount to fetch live data if available
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const statusRes = await fetch(`${API_BASE_URL}/status`);
        if (statusRes.ok) {
          setApiOnline(true);

          // Fetch clients
          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          if (clientsRes.ok) {
            const data = await clientsRes.json();
            setClients(data);
          }

          // Fetch invoices
          const invoicesRes = await fetch(`${API_BASE_URL}/invoices`);
          if (invoicesRes.ok) {
            const data = await invoicesRes.json();
            setInvoices(data);
          }

          // Fetch tickets
          const ticketsRes = await fetch(`${API_BASE_URL}/tickets`);
          if (ticketsRes.ok) {
            const data = await ticketsRes.json();
            setTickets(data);
          }

          // Fetch logs
          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          if (logsRes.ok) {
            const data = await logsRes.json();
            setLogs(data);
          }
        }
      } catch (err) {
        console.log("Backend offline, running in offline fallback mode with local state simulation.");
        setApiOnline(false);
      }
    };
    fetchAllData();
  }, []);

  // Poll for logs every 6 seconds if API is online
  useEffect(() => {
    if (!apiOnline) return;
    const interval = setInterval(async () => {
      try {
        const logsRes = await fetch(`${API_BASE_URL}/logs`);
        if (logsRes.ok) {
          const data = await logsRes.json();
          setLogs(data);
        }
      } catch (err) {
        console.error("Error polling logs:", err);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [apiOnline]);

  // Handlers for client registration
  const handleAddClient = async (e) => {
    e.preventDefault();
    const selectedPlanObj = mockPlans.find(p => p.nome === newClient.plano) || mockPlans[0];

    const clientPayload = {
      ...newClient,
      valor_plano: selectedPlanObj.valor,
      pppoe_user: newClient.nome.toLowerCase().replace(/\s+/g, '_'),
      pppoe_pass: 'ed' + Math.floor(100000 + Math.random() * 900000),
      ip_address: `172.16.10.${Math.floor(10 + Math.random() * 240)}`
    };

    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/clients`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clientPayload)
        });
        if (res.ok) {
          // Re-fetch all updated states from PostgreSQL
          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          const cliData = await clientsRes.json();
          setClients(cliData);

          const invoicesRes = await fetch(`${API_BASE_URL}/invoices`);
          const invData = await invoicesRes.json();
          setInvoices(invData);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);

          setShowAddClient(false);
          setWebhookMessage({
            type: 'success',
            text: `Cliente ${clientPayload.nome} cadastrado com sucesso via API no banco PostgreSQL.`
          });
          setTimeout(() => setWebhookMessage(null), 5000);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Local Fallback:
    const createdClient = {
      ...clientPayload,
      id: clients.length + 1,
      status: 'Ativo',
      onu_signal: '-20.1 dBm',
      onu_status: 'Online',
      historico: [
        { data: new Date().toISOString().split('T')[0], tipo: "Instalação", desc: "Cadastro efetuado e serviços ativos no Radius (Offline)", valor: selectedPlanObj.valor, status: "Pago" }
      ]
    };

    setClients([createdClient, ...clients]);
    setShowAddClient(false);

    // Add corresponding invoice
    const newInvoice = {
      id: `FAT-${Math.floor(1000 + Math.random() * 9000)}`,
      clienteId: createdClient.id,
      clienteNome: createdClient.nome,
      valor: createdClient.valor_plano,
      vencimento: `2026-08-${createdClient.vencimento_dia.toString().padStart(2, '0')}`,
      status: 'Pendente',
      metodo: 'Pix',
      linkPix: `00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_${createdClient.pppoe_user}_082026`
    };
    setInvoices([newInvoice, ...invoices]);

    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR'),
      modulo: "Radius Server",
      msg: `Novo cliente provisionado: '${createdClient.pppoe_user}' com IP ${createdClient.ip_address} (Local Fallback)`,
      tipo: "success"
    };
    setLogs([newLog, ...logs]);
  };

  // Handlers for ticket registration
  const handleAddTicket = async (e) => {
    e.preventDefault();
    const clientObj = clients.find(c => c.id === parseInt(newTicket.clienteId));
    if (!clientObj) return;

    const ticketPayload = {
      clienteId: clientObj.id,
      clienteNome: clientObj.nome,
      tipo: newTicket.tipo,
      tecnico: newTicket.tecnico,
      prioridade: newTicket.prioridade,
      descricao: newTicket.descricao,
      endereco: clientObj.endereco,
      cto_caixa: clientObj.cto_associada
    };

    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/tickets`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ticketPayload)
        });
        if (res.ok) {
          const ticketsRes = await fetch(`${API_BASE_URL}/tickets`);
          const data = await ticketsRes.json();
          setTickets(data);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);

          setShowAddTicket(false);
          setWebhookMessage({
            type: 'success',
            text: `Nova O.S. aberta via API para ${clientObj.nome}.`
          });
          setTimeout(() => setWebhookMessage(null), 5000);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Fallback:
    const createdTicket = {
      ...ticketPayload,
      id: `OS-${Math.floor(500 + Math.random() * 500)}`,
      status: 'Aberta',
      data_abertura: new Date().toISOString().split('T')[0],
      fotos: []
    };

    setTickets([createdTicket, ...tickets]);
    setShowAddTicket(false);

    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR'),
      modulo: "CRM Suporte",
      msg: `Nova O.S. ${createdTicket.id} aberta para o cliente ${clientObj.nome} (Local Fallback)`,
      tipo: "info"
    };
    setLogs([newLog, ...logs]);
  };

  // Simulates dynamic Pix webhook callback or clearing via backend
  const simulatePaymentWebhook = async (invoiceId) => {
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/pay`, {
          method: 'POST'
        });
        if (res.ok) {
          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          const cliData = await clientsRes.json();
          setClients(cliData);

          const invoicesRes = await fetch(`${API_BASE_URL}/invoices`);
          const invData = await invoicesRes.json();
          setInvoices(invData);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);

          setWebhookMessage({
            type: 'success',
            text: `Webhook recebido! Fatura ${invoiceId} liquidada no PostgreSQL e PPPoE ativo via Mikrotik Core (API Online).`
          });
          setTimeout(() => setWebhookMessage(null), 6000);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Local Fallback:
    const updatedInvoices = invoices.map(inv => {
      if (inv.id === invoiceId) {
        return { ...inv, status: 'Paga' };
      }
      return inv;
    });

    const targetInvoice = invoices.find(inv => inv.id === invoiceId);
    if (!targetInvoice) return;

    const updatedClients = clients.map(cli => {
      if (cli.id === targetInvoice.clienteId) {
        return {
          ...cli,
          status: 'Ativo',
          onu_status: 'Online',
          onu_signal: '-19.8 dBm'
        };
      }
      return cli;
    });

    setInvoices(updatedInvoices);
    setClients(updatedClients);

    const timeString = new Date().toLocaleTimeString('pt-BR');
    const newSuccessLog = {
      time: timeString,
      modulo: "Pix Gateway",
      msg: `Webhook recebido! Confirmação de pagamento para ${targetInvoice.id} (${targetInvoice.clienteNome})`,
      tipo: "success"
    };

    const newActivationLog = {
      time: timeString,
      modulo: "Mikrotik RouterOS",
      msg: `Auto-desbloqueio executado. Secret PPPoE '${targetInvoice.clienteNome.toLowerCase().replace(/\s+/g, '_')}' liberado.`,
      tipo: "success"
    };

    setLogs([newSuccessLog, newActivationLog, ...logs]);

    setWebhookMessage({
      type: 'success',
      text: `Sucesso! Fatura ${invoiceId} baixada via Webhook e conexão reestabelecida automaticamente para o cliente ${targetInvoice.clienteNome}.`
    });

    setTimeout(() => setWebhookMessage(null), 6000);
  };

  // Desbloqueio em Confiança (Trust Unlock 48h)
  const executeTrustUnlock = async (clientId) => {
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/clients/${clientId}/toggle-status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'trust' })
        });
        if (res.ok) {
          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          const cliData = await clientsRes.json();
          setClients(cliData);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);

          const target = cliData.find(c => c.id === clientId);
          setWebhookMessage({
            type: 'info',
            text: `Desbloqueio em confiança realizado via API para ${target?.nome || 'Cliente'}!`
          });
          setTimeout(() => setWebhookMessage(null), 5000);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Local Fallback:
    setClients(clients.map(cli => {
      if (cli.id === clientId) {
        return { ...cli, status: 'Ativo', onu_status: 'Online', onu_signal: '-20.5 dBm (Desbloqueio Confiança 48h)' };
      }
      return cli;
    }));

    const target = clients.find(c => c.id === clientId);

    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR'),
      modulo: "CRM Suporte",
      msg: `Desbloqueio em Confiança ativado por 48 horas para ${target.nome}`,
      tipo: "warning"
    };
    setLogs([newLog, ...logs]);

    setWebhookMessage({
      type: 'info',
      text: `Desbloqueio em confiança realizado! Cliente ${target.nome} liberado provisoriamente por 48 horas.`
    });
    setTimeout(() => setWebhookMessage(null), 5000);
  };

  // Block / Unblock Client (Toggle)
  const handleToggleClientStatus = async (cli) => {
    const nextAction = cli.status === 'Ativo' ? 'block' : 'unblock';
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/clients/${cli.id}/toggle-status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: nextAction })
        });
        if (res.ok) {
          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          const cliData = await clientsRes.json();
          setClients(cliData);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Local Fallback:
    setClients(clients.map(c => {
      if (c.id === cli.id) {
        const isCurrentlyActive = c.status === 'Ativo';
        return {
          ...c,
          status: isCurrentlyActive ? 'Bloqueado' : 'Ativo',
          onu_status: isCurrentlyActive ? 'Offline' : 'Online',
          onu_signal: isCurrentlyActive ? 'Sem Sinal' : '-19.5 dBm'
        };
      }
      return c;
    }));

    const nextStatus = cli.status === 'Ativo' ? 'Bloqueado' : 'Ativo';
    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR'),
      modulo: "Mikrotik RouterOS",
      msg: `Cliente PPPoE '${cli.pppoe_user}' alterado para status ${nextStatus} (Local Fallback)`,
      tipo: cli.status === 'Ativo' ? "error" : "success"
    };
    setLogs([newLog, ...logs]);
  };

  // Resolve Ticket / Conclude O.S.
  const handleResolveTicket = async (osId, clientToActivateId) => {
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/tickets/${osId}/resolve`, {
          method: 'POST'
        });
        if (res.ok) {
          if (clientToActivateId) {
            await fetch(`${API_BASE_URL}/clients/${clientToActivateId}/toggle-status`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'unblock' })
            });
          }

          const clientsRes = await fetch(`${API_BASE_URL}/clients`);
          const cliData = await clientsRes.json();
          setClients(cliData);

          const ticketsRes = await fetch(`${API_BASE_URL}/tickets`);
          const ticketData = await ticketsRes.json();
          setTickets(ticketData);

          const logsRes = await fetch(`${API_BASE_URL}/logs`);
          const logData = await logsRes.json();
          setLogs(logData);

          setWebhookMessage({
            type: 'success',
            text: `Ordem de Serviço ${osId} concluída com sucesso via API no backend!`
          });
          setTimeout(() => setWebhookMessage(null), 5000);
          return;
        }
      } catch (err) {
        console.error("API error, using offline fallback.", err);
      }
    }

    // Fallback:
    setTickets(tickets.map(t => {
      if (t.id === osId) {
        return {
          ...t,
          status: 'Concluída',
          data_conclusao: new Date().toISOString().split('T')[0],
          fotos: ["https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500&auto=format&fit=crop&q=60"]
        };
      }
      return t;
    }));

    if (clientToActivateId) {
      setClients(clients.map(c => {
        if (c.id === clientToActivateId) {
          return { ...c, status: 'Ativo', onu_status: 'Online', onu_signal: '-19.2 dBm' };
        }
        return c;
      }));
    }

    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR'),
      modulo: "Técnico App",
      msg: `O.S. ${osId} concluída pelo técnico. Sinal da ONU sincronizado em -19.2 dBm.`,
      tipo: "success"
    };
    setLogs([newLog, ...logs]);
    setWebhookMessage({
      type: 'success',
      text: `Ordem de Serviço ${osId} concluída! Sinal da ONU sincronizado em -19.2 dBm e conexão ativa.`
    });
    setTimeout(() => setWebhookMessage(null), 5000);
  };

  return (
    <div className="min-h-screen flex bg-[#0F172A] text-slate-100">
      {/* Sidebar Layout */}
      <aside className="w-72 bg-[#1E293B] border-r border-slate-700 flex flex-col justify-between">
        <div>
          {/* Company Branding & Logo */}
          <div className="p-6 border-b border-slate-700 flex items-center gap-3">
            <img src="/logo.png" alt="ED Soluções" className="h-10 w-10 object-contain rounded bg-white p-1" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white m-0 leading-none">ED Soluções</h1>
              <span className="text-xs text-blue-400 font-semibold tracking-wider uppercase">CRM ISP & Telecom</span>
            </div>
          </div>

          {/* Sidebar Menu */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            >
              <LayoutDashboard size={18} />
              <span>Painel Geral</span>
            </button>
            <button
              onClick={() => setActiveTab('clientes')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'clientes' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            >
              <Users size={18} />
              <span>Gestão de Clientes</span>
            </button>
            <button
              onClick={() => setActiveTab('financeiro')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'financeiro' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            >
              <DollarSign size={18} />
              <span>Financeiro (Pix/Cobrança)</span>
            </button>
            <button
              onClick={() => setActiveTab('chamados')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'chamados' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            >
              <Wrench size={18} />
              <span>Ordens de Serviço (O.S.)</span>
            </button>
            <button
              onClick={() => setActiveTab('rede')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'rede' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}
            >
              <Network size={18} />
              <span>Infra & Automação</span>
            </button>
          </nav>
        </div>

        {/* Technical Stack / Version Info */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-slate-400 font-medium">Servidor Online</span>
          </div>
          <p className="text-xs text-slate-500">NodeJS API: Active</p>
          <p className="text-xs text-slate-500">Mikrotik Sync: Online (172.16.0.1)</p>
          <p className="text-xs text-slate-500">n8n Workflow Engine: Active</p>
          <div className="mt-3 text-[10px] text-blue-400 font-mono text-center">
            v2.1.0-beta • Fuso SP
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-700 bg-[#1E293B] px-8 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {activeTab === 'dashboard' && 'Painel de Controle Principal'}
              {activeTab === 'clientes' && 'Gestão Estratégica de Clientes'}
              {activeTab === 'financeiro' && 'Faturamento & Gateway de Pagamentos'}
              {activeTab === 'chamados' && 'Painel de Ordens de Serviço & Suporte'}
              {activeTab === 'rede' && 'Infraestrutura Mikrotik, Radius & Orquestração n8n'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
              <Clock size={14} className="text-blue-400" />
              <span>America/Sao_Paulo</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full font-semibold">Admin</span>
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">
                ED
              </div>
            </div>
          </div>
        </header>

        {/* Feedback / Webhook Notifications */}
        {webhookMessage && (
          <div className={`mx-8 mt-6 p-4 rounded-lg flex items-center gap-3 border ${webhookMessage.type === 'success' ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' : 'bg-blue-950/80 border-blue-500 text-blue-200'}`}>
            {webhookMessage.type === 'success' ? <CheckCircle className="text-emerald-400" /> : <Activity className="text-blue-400" />}
            <span className="text-sm font-medium">{webhookMessage.text}</span>
          </div>
        )}

        {/* Dynamic Views based on activeTab */}
        <div className="p-8 flex-1">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'clientes' && renderClientes()}
          {activeTab === 'financeiro' && renderFinanceiro()}
          {activeTab === 'chamados' && renderChamados()}
          {activeTab === 'rede' && renderRede()}
        </div>
      </main>
    </div>
  );

  // VIEW 1: DASHBOARD
  function renderDashboard() {
    const totalClients = clients.length;
    const activeClients = clients.filter(c => c.status === 'Ativo').length;
    const blockedClients = clients.filter(c => c.status === 'Bloqueado').length;
    const openOS = tickets.filter(t => t.status !== 'Concluída').length;
    const collectedRevenue = invoices.filter(i => i.status === 'Paga').reduce((sum, current) => sum + current.valor, 0);

    return (
      <div className="space-y-6">
        {/* Metricas Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clientes Ativos</p>
              <h3 className="text-3xl font-bold mt-1 text-emerald-400">{activeClients} <span className="text-xs text-slate-400 font-normal">/ {totalClients}</span></h3>
              <p className="text-xs text-slate-500 mt-2">Sincronizado via Mikrotik PPPoE</p>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
              <Users size={24} />
            </div>
          </div>

          <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bloqueados (Débito)</p>
              <h3 className="text-3xl font-bold mt-1 text-rose-500">{blockedClients}</h3>
              <p className="text-xs text-rose-400/80 mt-2 flex items-center gap-1">
                <ShieldAlert size={12} />
                Suspensão Automática Ativa
              </p>
            </div>
            <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
              <Lock size={24} />
            </div>
          </div>

          <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ordens de Serviço Abertas</p>
              <h3 className="text-3xl font-bold mt-1 text-amber-500">{openOS}</h3>
              <p className="text-xs text-slate-500 mt-2">2 Técnicos em campo</p>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500">
              <Wrench size={24} />
            </div>
          </div>

          <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Receita Mensal Simulação</p>
              <h3 className="text-3xl font-bold mt-1 text-white">R$ {collectedRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
              <p className="text-xs text-emerald-400 mt-2">Baixa automática via Pix/Gateway</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
              <DollarSign size={24} />
            </div>
          </div>
        </div>

        {/* Area Central: Mapa de Viabilidade e Painel de Alertas de Rede */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mapa de Viabilidade (Fase 3 / PostGIS / Geolocalização) */}
          <div className="lg:col-span-2 bg-[#1E293B] rounded-xl border border-slate-700 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <MapPin size={18} className="text-red-500" />
                  Mapa Integrado de Viabilidade Técnica & Cobertura de Fibra
                </h3>
                <p className="text-xs text-slate-400 mt-1">Status e localização em tempo real das caixas de atendimento (CTO), Clientes e O.S.</p>
              </div>
              <span className="text-xs bg-blue-900/50 text-blue-300 border border-blue-700 px-2 py-1 rounded">Sincronizado com PostGIS</span>
            </div>

            {/* Simulação Gráfica Interativa do Mapa */}
            <div className="flex-1 bg-[#0F172A] rounded-lg border border-slate-700 min-h-[350px] relative overflow-hidden flex items-center justify-center">
              {/* background grid representing the map */}
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }}></div>

              {/* Central Map Graphic Elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[80%] border border-slate-800 bg-[#1e293b]/20 rounded-lg">
                {/* Desenhando Ruas e conexões fictícias */}
                <div className="absolute top-1/4 left-0 right-0 h-1 bg-slate-800/40"></div>
                <div className="absolute top-2/3 left-0 right-0 h-1 bg-slate-800/40"></div>
                <div className="absolute top-0 bottom-0 left-1/3 w-1 bg-slate-800/40"></div>
                <div className="absolute top-0 bottom-0 left-2/3 w-1 bg-slate-800/40"></div>

                {/* CTOs */}
                {mockCTOs.map((cto, idx) => (
                  <div key={cto.id} className="absolute group cursor-pointer" style={{
                    top: `${40 + (idx * 15)}%`,
                    left: `${20 + (idx * 18)}%`
                  }}>
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center animate-pulse">
                        <Network size={12} className="text-blue-400" />
                      </div>
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-[10px] px-1 py-0.5 rounded border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 text-white">
                        {cto.nome} ({cto.portasDisponiveis} livres)
                      </span>
                    </div>
                  </div>
                ))}

                {/* Clientes */}
                {clients.map((cli, idx) => (
                  <div key={cli.id} className="absolute group cursor-pointer" style={{
                    top: `${20 + (idx * 18)}%`,
                    left: `${35 + (idx * 15)}%`
                  }}>
                    <div className="relative">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${cli.status === 'Ativo' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : cli.status === 'Bloqueado' ? 'bg-rose-500/20 border-rose-500 text-rose-400' : 'bg-amber-500/20 border-amber-500 text-amber-400'}`}>
                        <Users size={10} />
                      </div>
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-[10px] px-2 py-1 rounded border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 text-white shadow-xl">
                        {cli.nome} • {cli.plano}<br/>
                        Sinal ONU: <span className={cli.onu_status === 'Online' ? 'text-emerald-400' : 'text-rose-400'}>{cli.onu_signal}</span>
                      </span>
                    </div>
                  </div>
                ))}

                {/* Tecnicos em Campo */}
                <div className="absolute top-1/3 left-1/2 group cursor-pointer">
                  <div className="relative">
                    <div className="w-7 h-7 bg-amber-500/30 border-2 border-amber-500 rounded-full flex items-center justify-center animate-bounce">
                      <Wrench size={12} className="text-amber-400" />
                    </div>
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-[10px] px-1.5 py-0.5 rounded border border-slate-700 whitespace-nowrap text-white">
                      Jean (Em Rota O.S.)
                    </span>
                  </div>
                </div>
              </div>

              {/* Legenda do Mapa */}
              <div className="absolute bottom-4 left-4 bg-slate-900/90 border border-slate-700 rounded-lg p-3 text-xs space-y-1.5 z-10">
                <div className="flex items-center gap-2 text-slate-300 font-bold border-b border-slate-700 pb-1 mb-1">
                  <span>Legendas do Mapa</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center"><Network size={8} className="text-white" /></span>
                  <span className="text-[10px] text-slate-300">Caixa de Atendimento (CTO)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500"></span>
                  <span className="text-[10px] text-slate-300">Cliente Online/Ativo</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/20 border border-rose-500"></span>
                  <span className="text-[10px] text-slate-300">Cliente Bloqueado/Offline</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center"><Wrench size={8} className="text-amber-400" /></span>
                  <span className="text-[10px] text-slate-300">Técnico em Deslocamento</span>
                </div>
              </div>
            </div>
          </div>

          {/* Logs de Rede / n8n Automation Engine */}
          <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700">
              <h3 className="text-md font-bold text-white flex items-center gap-2">
                <Activity size={18} className="text-blue-400" />
                Logs & Automações (n8n Engine)
              </h3>
              <span className="text-[10px] font-bold bg-blue-900/40 text-blue-400 px-2 py-0.5 rounded border border-blue-700">Realtime</span>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto max-h-[350px]">
              {logs.map((log, idx) => (
                <div key={idx} className="text-xs p-3 rounded bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-slate-400 text-[10px]">
                    <span className="font-semibold px-1.5 py-0.5 bg-slate-800 rounded">{log.modulo}</span>
                    <span>{log.time}</span>
                  </div>
                  <p className={`font-mono text-xs ${log.tipo === 'success' ? 'text-emerald-400' : log.tipo === 'error' ? 'text-rose-400' : log.tipo === 'warning' ? 'text-amber-400' : 'text-slate-300'}`}>
                    {log.msg}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveTab('rede')}
              className="mt-4 w-full py-2 bg-slate-800 text-slate-300 rounded text-xs font-semibold hover:bg-slate-700 transition"
            >
              Configurar Webhooks & Integrações
            </button>
          </div>
        </div>

        {/* Linha Inferior com Resumo de Clientes Bloqueados e Detalhes */}
        <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <ShieldAlert size={18} className="text-rose-500" />
              Atenção: Clientes Inadimplentes com Sinalização de Bloqueio Automático
            </h3>
            <span className="text-xs text-slate-400">Tempo de tolerância padrão: 5 dias após vencimento</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clients.filter(c => c.status === 'Bloqueado' || c.status === 'Pendente').map(cli => (
              <div key={cli.id} className="p-4 rounded-lg bg-slate-900/60 border border-slate-700 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">{cli.nome}</h4>
                  <p className="text-xs text-slate-400">{cli.plano} • R$ {cli.valor_plano.toFixed(2)}</p>
                  <p className="text-xs text-rose-400 mt-1">Status do Sinal ONU: <span className="font-bold">{cli.onu_signal}</span></p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => executeTrustUnlock(cli.id)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-semibold transition flex items-center gap-1"
                  >
                    <Unlock size={12} />
                    Desbloquear (48h)
                  </button>
                  <button
                    onClick={() => {
                      setSelectedClient(cli);
                      setActiveTab('clientes');
                    }}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold transition"
                  >
                    Ver Detalhes
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: CLIENTES GESTÃO
  function renderClientes() {
    const filteredClients = clients.filter(cli => {
      const matchQuery = cli.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cli.cpf_cnpj.includes(searchQuery) ||
                          cli.pppoe_user.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'Todos' || cli.status === statusFilter;
      return matchQuery && matchStatus;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#1E293B] p-4 rounded-xl border border-slate-700">
          <div className="flex flex-1 items-center gap-3 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Buscar cliente por nome, CPF ou PPPoE..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0F172A] border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 bg-[#0F172A] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent focus:outline-none text-xs font-semibold text-slate-300 cursor-pointer"
              >
                <option value="Todos">Todos Status</option>
                <option value="Ativo">Ativos</option>
                <option value="Bloqueado">Bloqueados</option>
                <option value="Pendente">Pendentes</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => setShowAddClient(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus size={16} />
            Cadastrar Novo Cliente
          </button>
        </div>

        {/* Modal Novo Cliente */}
        {showAddClient && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#1E293B] border border-slate-700 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-4 mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users size={20} className="text-blue-400" />
                  Cadastrar Cliente e Provisionar Fibra
                </h3>
                <button onClick={() => setShowAddClient(false)} className="text-slate-400 hover:text-white font-bold">X</button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={newClient.nome}
                      onChange={(e) => setNewClient({...newClient, nome: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">CPF ou CNPJ</label>
                    <input
                      type="text"
                      required
                      placeholder="123.456.789-00"
                      value={newClient.cpf_cnpj}
                      onChange={(e) => setNewClient({...newClient, cpf_cnpj: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Telefone (WhatsApp)</label>
                    <input
                      type="text"
                      required
                      placeholder="(11) 98765-4321"
                      value={newClient.telefone}
                      onChange={(e) => setNewClient({...newClient, telefone: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">E-mail</label>
                    <input
                      type="email"
                      required
                      placeholder="email@exemplo.com"
                      value={newClient.email}
                      onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Endereço de Instalação</label>
                    <input
                      type="text"
                      required
                      value={newClient.endereco}
                      onChange={(e) => setNewClient({...newClient, endereco: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Escolher Plano de Internet</label>
                    <select
                      value={newClient.plano}
                      onChange={(e) => setNewClient({...newClient, plano: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {mockPlans.map(plan => (
                        <option key={plan.id} value={plan.nome}>{plan.nome} - R$ {plan.valor.toFixed(2)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Dia de Vencimento</label>
                    <select
                      value={newClient.vencimento_dia}
                      onChange={(e) => setNewClient({...newClient, vencimento_dia: parseInt(e.target.value)})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value={5}>Dia 5</option>
                      <option value={10}>Dia 10</option>
                      <option value={12}>Dia 12</option>
                      <option value={15}>Dia 15</option>
                      <option value={20}>Dia 20</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Caixa de Atendimento (CTO)</label>
                    <select
                      value={newClient.cto_associada}
                      onChange={(e) => setNewClient({...newClient, cto_associada: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {mockCTOs.map(cto => (
                        <option key={cto.id} value={cto.id}>{cto.nome} ({cto.portasDisponiveis} Portas Livres)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Coordenadas (Lat, Lng)</label>
                    <input
                      type="text"
                      placeholder="-23.550520, -46.633308"
                      onChange={(e) => {
                        const coords = e.target.value.split(',');
                        if (coords.length === 2) {
                          setNewClient({
                            ...newClient,
                            lat: parseFloat(coords[0].trim()),
                            lng: parseFloat(coords[1].trim())
                          });
                        }
                      }}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddClient(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition shadow-lg shadow-blue-500/20"
                  >
                    Provisionar no Mikrotik & Salvar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tabela de Clientes */}
        <div className="bg-[#1E293B] rounded-xl border border-slate-700 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F172A]/50 border-b border-slate-700 text-xs font-bold text-slate-300 uppercase">
                <th className="p-4">Cliente / CPF</th>
                <th className="p-4">Plano / Vencimento</th>
                <th className="p-4">PPPoE & IP</th>
                <th className="p-4">ONU Signal / Status</th>
                <th className="p-4">Status Financeiro</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 text-sm">
              {filteredClients.map(cli => (
                <tr key={cli.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-4">
                    <div className="font-bold text-white">{cli.nome}</div>
                    <div className="text-xs text-slate-400">{cli.cpf_cnpj}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-slate-200">{cli.plano}</div>
                    <div className="text-xs text-slate-400">Vence dia {cli.vencimento_dia}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-mono text-xs text-blue-400">{cli.pppoe_user}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{cli.ip_address}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${cli.onu_status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                      <span className="font-semibold text-slate-200">{cli.onu_status}</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{cli.onu_signal}</div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      cli.status === 'Ativo' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                      cli.status === 'Bloqueado' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' :
                      'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}>
                      {cli.status === 'Ativo' && <CheckCircle size={12} />}
                      {cli.status === 'Bloqueado' && <Lock size={12} />}
                      {cli.status === 'Pendente' && <AlertTriangle size={12} />}
                      {cli.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedClient(cli)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition"
                        title="Ver Detalhes & Histórico"
                      >
                        <Eye size={16} />
                      </button>

                      {cli.status !== 'Ativo' && (
                        <button
                          onClick={() => executeTrustUnlock(cli.id)}
                          className="p-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded transition"
                          title="Desbloqueio Confiança 48h"
                        >
                          <Unlock size={16} />
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleClientStatus(cli)}
                        className={`p-1.5 rounded transition ${cli.status === 'Ativo' ? 'bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white' : 'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white'}`}
                        title={cli.status === 'Ativo' ? "Bloquear PPPoE" : "Ativar Conexão"}
                      >
                        {cli.status === 'Ativo' ? <Lock size={16} /> : <Unlock size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal de Detalhes do Cliente */}
        {selectedClient && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#1E293B] border border-slate-700 rounded-xl max-w-3xl w-full p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between border-b border-slate-700 pb-4 mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Eye className="text-blue-400" size={20} />
                  Ficha Completa do Cliente: {selectedClient.nome}
                </h3>
                <button onClick={() => setSelectedClient(null)} className="text-slate-400 hover:text-white font-bold">X</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Informacoes de Cadastro */}
                <div className="space-y-3 bg-[#0F172A] p-4 rounded-lg border border-slate-700">
                  <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Dados Cadastrais</h4>
                  <div className="text-sm space-y-2">
                    <p><span className="text-slate-400 font-medium">Nome:</span> <span className="text-white font-bold">{selectedClient.nome}</span></p>
                    <p><span className="text-slate-400 font-medium">CPF/CNPJ:</span> <span className="text-white font-mono">{selectedClient.cpf_cnpj}</span></p>
                    <p><span className="text-slate-400 font-medium">Telefone:</span> <span className="text-white">{selectedClient.telefone}</span></p>
                    <p><span className="text-slate-400 font-medium">Email:</span> <span className="text-white">{selectedClient.email}</span></p>
                    <p><span className="text-slate-400 font-medium">Endereço:</span> <span className="text-slate-200 text-xs">{selectedClient.endereco}</span></p>
                    <p><span className="text-slate-400 font-medium">Cidade:</span> <span className="text-slate-200">{selectedClient.cidade}</span></p>
                  </div>
                </div>

                {/* Tecnico e PPPoE */}
                <div className="space-y-3 bg-[#0F172A] p-4 rounded-lg border border-slate-700">
                  <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Configuração de Conectividade</h4>
                  <div className="text-sm space-y-2">
                    <p><span className="text-slate-400 font-medium">Plano Contratado:</span> <span className="text-emerald-400 font-bold">{selectedClient.plano}</span></p>
                    <p><span className="text-slate-400 font-medium">Valor Mensal:</span> <span className="text-white">R$ {selectedClient.valor_plano.toFixed(2)}</span></p>
                    <p><span className="text-slate-400 font-medium">Usuário PPPoE:</span> <span className="text-blue-400 font-mono text-xs">{selectedClient.pppoe_user}</span></p>
                    <p><span className="text-slate-400 font-medium">Senha PPPoE:</span> <span className="text-white font-mono text-xs">{selectedClient.pppoe_pass}</span></p>
                    <p><span className="text-slate-400 font-medium">IP Designado:</span> <span className="text-white font-mono text-xs">{selectedClient.ip_address}</span></p>
                    <p><span className="text-slate-400 font-medium">Caixa CTO:</span> <span className="text-amber-400 font-semibold text-xs">{selectedClient.cto_associada}</span></p>
                  </div>
                </div>
              </div>

              {/* Histórico Financeiro / Atividades */}
              <div className="mt-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Histórico de Cobrança / Atendimento</h4>
                <div className="bg-[#0F172A] rounded-lg border border-slate-700 divide-y divide-slate-800 text-xs">
                  {selectedClient.historico.map((hist, index) => (
                    <div key={index} className="p-3 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">{hist.desc}</div>
                        <div className="text-slate-400 mt-0.5">{hist.data} • {hist.tipo}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-slate-200">R$ {hist.valor.toFixed(2)}</div>
                        <div className="text-[10px] text-emerald-400">{hist.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Botões de Ação na ficha */}
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-700 mt-6">
                <button
                  onClick={() => {
                    executeTrustUnlock(selectedClient.id);
                    setSelectedClient(null);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-semibold transition flex items-center gap-2"
                >
                  <Unlock size={16} />
                  Desbloqueio em Confiança
                </button>
                <button
                  onClick={() => setSelectedClient(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition"
                >
                  Fechar Ficha
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // VIEW 3: FINANCEIRO
  function renderFinanceiro() {
    return (
      <div className="space-y-6">
        <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700">
            <div>
              <h3 className="text-md font-bold text-white flex items-center gap-2">
                <DollarSign size={18} className="text-blue-400" />
                Gateway de Pagamento Integrado (Asaas / Efí / Mercado Pago)
              </h3>
              <p className="text-xs text-slate-400 mt-1">Geração dinâmica de Pix, Boletos bancários e Webhook automático de liberação de rede.</p>
            </div>
            <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full font-bold flex items-center gap-1">
              <Zap size={12} className="animate-pulse" />
              Webhook de Baixa: Online
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Listagem de Faturas emitidas */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Últimas Faturas</h4>
              <div className="space-y-3">
                {invoices.map(inv => (
                  <div key={inv.id} className="p-4 rounded-lg bg-slate-900/60 border border-slate-700 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-blue-400 font-bold">{inv.id}</span>
                        <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{inv.metodo}</span>
                      </div>
                      <h5 className="text-sm font-bold text-white mt-1">{inv.clienteNome}</h5>
                      <p className="text-xs text-slate-400">Vencimento: {inv.vencimento}</p>
                    </div>

                    <div className="text-right flex flex-col items-end gap-2">
                      <div className="font-bold text-white">R$ {inv.valor.toFixed(2)}</div>

                      <div className="flex items-center gap-1.5">
                        <span className={`inline-block w-2 h-2 rounded-full ${inv.status === 'Paga' ? 'bg-emerald-500' : inv.status === 'Vencida' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'}`}></span>
                        <span className="text-xs font-semibold text-slate-200">{inv.status}</span>
                      </div>

                      {inv.status !== 'Paga' && (
                        <div className="flex gap-1.5 mt-1">
                          <button
                            onClick={() => simulatePaymentWebhook(inv.id)}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold transition"
                            title="Simular Webhook de Baixa"
                          >
                            Simular Pago
                          </button>
                          <button
                            onClick={() => {
                              const newLog = {
                                time: new Date().toLocaleTimeString('pt-BR'),
                                modulo: "Evolution API",
                                msg: `Mensagem de cobrança enviada via WhatsApp para ${inv.clienteNome} (${inv.id})`,
                                tipo: "success"
                              };
                              setLogs([newLog, ...logs]);
                              setWebhookMessage({
                                type: 'info',
                                text: `Disparo n8n enviado para WhatsApp via Evolution API com sucesso para ${inv.clienteNome}!`
                              });
                              setTimeout(() => setWebhookMessage(null), 4000);
                            }}
                            className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold transition flex items-center gap-1"
                            title="Disparar no WhatsApp via Evolution API"
                          >
                            <Send size={10} />
                            Cobrar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulador de QR Code de Pix Dinâmico */}
            <div className="bg-slate-900/60 p-6 rounded-lg border border-slate-700 flex flex-col items-center justify-center text-center">
              <h4 className="text-sm font-bold text-white mb-4">Simulador de PIX Dinâmico (Faturamento ISP)</h4>

              {/* Fake QR code using CSS */}
              <div className="w-44 h-44 bg-white p-2 rounded-lg flex items-center justify-center shadow-lg relative">
                {/* Generate dummy code shape */}
                <div className="w-full h-full bg-slate-900 flex flex-wrap p-2 gap-1 rounded">
                  <div className="w-12 h-12 bg-white rounded border-4 border-slate-950"></div>
                  <div className="w-12 h-12 bg-white rounded border-4 border-slate-950 ml-auto"></div>
                  <div className="w-full flex justify-between gap-1">
                    <div className="w-4 h-4 bg-white"></div>
                    <div className="w-6 h-6 bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white rounded-full">ED</div>
                    <div className="w-4 h-4 bg-white"></div>
                  </div>
                  <div className="w-12 h-12 bg-white rounded border-4 border-slate-950 mt-auto"></div>
                  <div className="w-12 h-12 bg-white rounded border-4 border-slate-950 mt-auto ml-auto"></div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-4 max-w-sm">
                Ao gerar um boleto ou fatura, o CRM gera automaticamente a chave Pix Copia e Cola associada à transação do cliente.
              </p>

              <div className="w-full mt-4 p-3 bg-slate-950 rounded border border-slate-800 text-left">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Código Pix Copia e Cola</span>
                <code className="text-[11px] text-emerald-400 font-mono break-all line-clamp-2 block mt-1">
                  00020101021226830014br.gov.bcb.pix2561api.itau.com.br/pix/v2/cobv/ed_solucoes_billing_system_072026_isp_service
                </code>
              </div>

              <div className="mt-4 flex gap-2">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <CheckCircle size={14} className="text-emerald-500" />
                  PIX Registrado no Banco
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 4: CHAMADOS E O.S. (APP DO TECNICO)
  function renderChamados() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-[#1E293B] p-4 rounded-xl border border-slate-700">
          <div>
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <Wrench size={18} className="text-amber-500" />
              Gestão de Chamados & Aplicativo Mobile do Técnico (React Native)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Distribua O.S., atribua técnicos qualificados e realize testes de recepção óptica (dBm) diretamente de campo.</p>
          </div>
          <button
            onClick={() => setShowAddTicket(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <Plus size={16} />
            Nova Ordem de Serviço
          </button>
        </div>

        {/* Modal Nova O.S. */}
        {showAddTicket && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#1E293B] border border-slate-700 rounded-xl max-w-lg w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-4 mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Wrench size={20} className="text-amber-500" />
                  Abrir Nova Ordem de Serviço
                </h3>
                <button onClick={() => setShowAddTicket(false)} className="text-slate-400 hover:text-white font-bold">X</button>
              </div>

              <form onSubmit={handleAddTicket} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Selecione o Cliente</label>
                  <select
                    required
                    value={newTicket.clienteId}
                    onChange={(e) => setNewTicket({...newTicket, clienteId: e.target.value})}
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Selecione um cliente...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Tipo de Serviço</label>
                  <select
                    value={newTicket.tipo}
                    onChange={(e) => setNewTicket({...newTicket, tipo: e.target.value})}
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Sem Conexão (Fibra Rompida?)">Sem Conexão (Fibra Rompida?)</option>
                    <option value="Instalação Nova FTTH">Instalação Nova FTTH</option>
                    <option value="Sinal Lento / Wi-Fi instável">Sinal Lento / Wi-Fi instável</option>
                    <option value="Mudança de Endereço">Mudança de Endereço</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Técnico Responsável</label>
                    <select
                      value={newTicket.tecnico}
                      onChange={(e) => setNewTicket({...newTicket, tecnico: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Jean Silveira (Técnico 1)">Jean Silveira (Técnico 1)</option>
                      <option value="Rodrigo Alencar (Técnico 2)">Rodrigo Alencar (Técnico 2)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Prioridade</label>
                    <select
                      value={newTicket.prioridade}
                      onChange={(e) => setNewTicket({...newTicket, prioridade: e.target.value})}
                      className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Crítica">Crítica</option>
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Descrição do Problema</label>
                  <textarea
                    required
                    value={newTicket.descricao}
                    onChange={(e) => setNewTicket({...newTicket, descricao: e.target.value})}
                    rows="3"
                    className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                  <button
                    type="button"
                    onClick={() => setShowAddTicket(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition"
                  >
                    Abrir O.S. & Sincronizar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Listagem de Ordens de Serviço Internas */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText size={16} />
              Ordens de Serviço Ativas
            </h4>

            <div className="space-y-4">
              {tickets.map(os => (
                <div key={os.id} className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-400">{os.id}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          os.prioridade === 'Alta' || os.prioridade === 'Crítica' ? 'bg-rose-950 text-rose-400 border border-rose-700' : 'bg-amber-950 text-amber-400 border border-amber-700'
                        }`}>
                          {os.prioridade}
                        </span>
                      </div>
                      <h4 className="text-md font-bold text-white mt-1">{os.clienteNome}</h4>
                    </div>

                    <span className={`px-3 py-1 rounded text-xs font-bold ${
                      os.status === 'Concluída' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500' :
                      os.status === 'Em Andamento' ? 'bg-blue-950 text-blue-400 border border-blue-500' :
                      'bg-slate-900 text-slate-400 border border-slate-700'
                    }`}>
                      {os.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold text-[10px]">Tipo de Serviço</span>
                      <span className="text-slate-200">{os.tipo}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block uppercase font-bold text-[10px]">Técnico Alocado</span>
                      <span className="text-slate-200">{os.tecnico}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block uppercase font-bold text-[10px]">Endereço</span>
                      <span className="text-slate-200">{os.endereco}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block uppercase font-bold text-[10px]">Caixa CTO</span>
                      <span className="text-amber-400 font-bold">{os.cto_caixa}</span>
                    </div>
                  </div>

                  <p className="text-xs bg-[#0F172A] p-3 rounded text-slate-300 font-medium border border-slate-800">
                    <span className="font-bold text-blue-400">Descrição:</span> {os.descricao}
                  </p>

                  {os.status !== 'Concluída' && (
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => handleResolveTicket(os.id, os.clienteId)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle size={12} />
                        Simular Conclusão de Serviço
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interface Móvel do Técnico Simulada (React Native) */}
          <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6 flex flex-col h-full">
            <div className="pb-3 border-b border-slate-700 mb-4 text-center">
              <h4 className="text-sm font-bold text-white flex items-center justify-center gap-2">
                <Camera size={16} className="text-blue-400" />
                App do Técnico (Offline-First)
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Simulação do aplicativo móvel de campo com suporte a cache local</p>
            </div>

            {/* Smart Phone Shell */}
            <div className="w-full max-w-sm mx-auto bg-slate-900 border-4 border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative" style={{ minHeight: '440px' }}>
              {/* Speaker / Camera Notch */}
              <div className="h-6 bg-slate-950 flex items-center justify-center relative">
                <div className="w-16 h-3 bg-slate-800 rounded-full"></div>
              </div>

              {/* Mobile Content screen */}
              <div className="p-4 flex-1 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between bg-slate-800 p-2 rounded border border-slate-700">
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Signal size={10} />
                      Sincronizado
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">Téc. Jean Silveira</span>
                  </div>

                  {/* Active O.S. list in mobile view */}
                  <div className="mt-3 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Minhas O.S. Designadas</span>
                    {tickets.filter(t => t.status !== 'Concluída').map(os => (
                      <div key={os.id} className="p-3 rounded bg-slate-800/80 border-l-4 border-amber-500 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white font-mono">{os.id}</span>
                          <span className="text-[10px] text-amber-400">{os.prioridade}</span>
                        </div>
                        <p className="font-semibold text-slate-100 mt-1">{os.clienteNome}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{os.endereco}</p>

                        {/* Interactive mobile completion controls */}
                        <div className="mt-3 pt-2 border-t border-slate-700 flex gap-1.5 justify-end">
                          <button
                            type="button"
                            className="bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded text-[10px] flex items-center gap-1 font-bold"
                          >
                            <Camera size={10} />
                            Foto
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveTicket(os.id, os.clienteId)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-[10px] flex items-center gap-1 font-bold"
                          >
                            Concluir
                          </button>
                        </div>
                      </div>
                    ))}
                    {tickets.filter(t => t.status !== 'Concluída').length === 0 && (
                      <div className="text-center p-6 text-slate-500 text-xs">
                        Nenhuma ordem de serviço pendente para você.
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950 p-2 rounded text-center text-[9px] text-slate-500">
                  WatermelonDB Offline Storage Active
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 5: REDE & PROVEDOR
  function renderRede() {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Servidores PPPoE / Concentrador Mikrotik */}
          <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6 space-y-4">
            <h3 className="text-md font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-3">
              <Server size={18} className="text-blue-400" />
              Concentradores Mikrotik & Radius
            </h3>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-900/60 rounded border border-slate-800">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-white">RB 4011 - Concentrador Core</span>
                  <span className="text-xs text-emerald-400 font-bold">Ativo</span>
                </div>
                <p className="text-slate-400 font-mono">Endereço IP: 172.16.0.1</p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Sessões PPPoE Ativas</span>
                    <span>1.240 / 2.000 IPs</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '62%' }}></div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-900/60 rounded border border-slate-800">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-white">Servidor Radius - FreeRadius</span>
                  <span className="text-xs text-emerald-400 font-bold">Sincronizado</span>
                </div>
                <p className="text-slate-400 font-mono">Timezone: America/Sao_Paulo</p>
                <p className="text-[10px] text-slate-500 mt-2">Validação em tempo real dos Secrets e bloqueio automatizado.</p>
              </div>

              <div className="p-4 bg-blue-950/40 rounded-lg border border-blue-900/60 text-slate-300">
                <h4 className="font-bold text-blue-400 mb-2">Comunicação e Provisionamento</h4>
                <p className="leading-relaxed text-[11px]">
                  O CRM comunica-se com a RB4011 via API/SSH. Quando o faturamento identifica uma pendência de mais de 5 dias através do cron job diário, ele altera a pool de IP do PPPoE do cliente para a pool <span className="font-mono bg-slate-900 text-rose-400 px-1 rounded">bloqueado_pool</span>, forçando a exibição da tela de notificação financeira.
                </p>
              </div>
            </div>
          </div>

          {/* Automações n8n & Evolution API (Whatsapp) */}
          <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6 space-y-4">
            <h3 className="text-md font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-3">
              <Radio size={18} className="text-indigo-400" />
              Automações & WhatsApp Engine (n8n)
            </h3>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-[#0F172A] rounded border border-slate-700/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-indigo-400">Fluxo n8n: Notificação Pré-Vencimento</span>
                  <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded">Ativo</span>
                </div>
                <p className="text-slate-400">Dispara automaticamente avisos de cobrança amigáveis via WhatsApp utilizando a Evolution API 5 dias antes da data limite.</p>
              </div>

              <div className="p-3.5 bg-[#0F172A] rounded border border-slate-700/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-indigo-400">Fluxo n8n: Confirmação e Desbloqueio</span>
                  <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded">Ativo</span>
                </div>
                <p className="text-slate-400">Ao detectar o callback de pagamento (Webhook) do banco parceiro, executa a requisição HTTP de desbloqueio de portas no concentrador instantaneamente.</p>
              </div>

              <div className="p-3.5 bg-[#0F172A] rounded border border-slate-700/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-indigo-400">Evolution API Connection</span>
                  <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded">Conectado</span>
                </div>
                <p className="text-slate-400">Instância WhatsApp ativa com taxa de entrega de 99.4% nas notificações de faturamento.</p>
              </div>
            </div>
          </div>

          {/* Testes de Diagnóstico de Rede */}
          <div className="bg-[#1E293B] rounded-xl border border-slate-700 p-6 space-y-4">
            <h3 className="text-md font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-3">
              <Activity size={18} className="text-emerald-400" />
              Simulador de Diagnóstico Técnico
            </h3>

            <div className="space-y-4 text-xs">
              <p className="text-slate-400">Insira um usuário PPPoE ou IP de um assinante para realizar testes ópticos e de latência diretos na infraestrutura.</p>

              <div>
                <label className="block text-slate-400 mb-1 font-bold uppercase text-[9px]">Selecionar Assinante</label>
                <select className="w-full bg-[#0F172A] border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500">
                  {clients.map(c => (
                    <option key={c.id} value={c.pppoe_user}>{c.nome} ({c.pppoe_user})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const newLog = {
                      time: new Date().toLocaleTimeString('pt-BR'),
                      modulo: "Mikrotik API",
                      msg: `Diagnóstico ping: 172.16.10.45 retornou 4ms, 0% perda de pacotes.`,
                      tipo: "success"
                    };
                    setLogs([newLog, ...logs]);
                    setWebhookMessage({
                      type: 'success',
                      text: "Sinal e Latência OK! Ping retornado: 4ms. Link robusto."
                    });
                    setTimeout(() => setWebhookMessage(null), 5000);
                  }}
                  className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded text-center transition"
                >
                  Testar Ping (ICMP)
                </button>
                <button
                  onClick={() => {
                    const newLog = {
                      time: new Date().toLocaleTimeString('pt-BR'),
                      modulo: "GPON OLT Sync",
                      msg: `Leitura óptica OLT GPON-SFP: -19.5 dBm. Margem de ruído adequada.`,
                      tipo: "success"
                    };
                    setLogs([newLog, ...logs]);
                    setWebhookMessage({
                      type: 'success',
                      text: "Medição óptica concluída: -19.5 dBm. Limite seguro: -15 a -25 dBm."
                    });
                    setTimeout(() => setWebhookMessage(null), 5000);
                  }}
                  className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded text-center transition"
                >
                  Medir Potência Óptica
                </button>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-800 text-slate-400 font-mono text-[10px]">
                <div className="flex justify-between border-b border-slate-800 pb-1 mb-1">
                  <span>OLT RX Power limit</span>
                  <span className="text-slate-300">-27.0 dBm</span>
                </div>
                <div className="flex justify-between">
                  <span>Sinal ONU médio atual</span>
                  <span className="text-emerald-400 font-bold">-19.5 dBm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
