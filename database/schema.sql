-- ==========================================
-- CRM ED SOLUÇÕES - MODELAGEM DE BANCO DE DADOS (POSTGRESQL & POSTGIS)
-- FASE 1: Modelagem das tabelas principais com suporte geoespacial
-- Fuso Horário de Referência: 'America/Sao_Paulo'
-- ==========================================

-- Habilitar a extensão espacial PostGIS para viabilidade e mapas de cobertura
CREATE EXTENSION IF NOT EXISTS postgis;

-- Configurar Timezone da sessão para garantir consistência
SET timezone = 'America/Sao_Paulo';

-- 1. TABELA DE PLANOS DE INTERNET (FTTH / DEDICADO)
CREATE TABLE IF NOT EXISTS planos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    velocidade VARCHAR(50) NOT NULL, -- Ex: "300 Mbps", "1 Gbps"
    valor NUMERIC(10, 2) NOT NULL CHECK (valor > 0),
    tecnologia VARCHAR(50) NOT NULL DEFAULT 'FTTH', -- FTTH, Dedicado, Rádio
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABELA DE CAIXAS DE ATENDIMENTO ÓPTICO (CTOs)
CREATE TABLE IF NOT EXISTS ctos (
    id VARCHAR(50) PRIMARY KEY, -- Ex: "CTO-01_BelaVista"
    nome VARCHAR(100) NOT NULL,
    total_portas INTEGER NOT NULL CHECK (total_portas IN (8, 16, 32)),
    portas_disponiveis INTEGER NOT NULL CHECK (portas_disponiveis >= 0),
    geom_location GEOMETRY(Point, 4326), -- Coordenadas geográficas (lat, lng)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_portas CHECK (portas_disponiveis <= total_portas)
);

-- Criar índice espacial para busca rápida de CTOs próximas
CREATE INDEX IF NOT EXISTS ctos_geom_idx ON ctos USING gist(geom_location);

-- 3. TABELA DE CLIENTES (ASSINANTES)
CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cpf_cnpj VARCHAR(20) NOT NULL UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    endereco TEXT NOT NULL,
    cidade VARCHAR(100) NOT NULL DEFAULT 'São Paulo - SP',
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Ativo', 'Bloqueado', 'Pendente')),

    -- Autenticação PPPoE / Provisionamento Mikrotik
    pppoe_user VARCHAR(50) NOT NULL UNIQUE,
    pppoe_pass VARCHAR(50) NOT NULL,
    ip_address INET, -- Endereço IP fixado ou reservado no Radius

    -- Monitoramento de Fibra e Sinais
    onu_signal NUMERIC(4, 1), -- dBi (Ex: -19.5)
    onu_status VARCHAR(20) NOT NULL DEFAULT 'Offline' CHECK (onu_status IN ('Online', 'Offline')),

    -- Associação de Infraestrutura
    cto_associada VARCHAR(50) REFERENCES ctos(id) ON DELETE SET NULL,
    vencimento_dia INTEGER NOT NULL DEFAULT 10 CHECK (vencimento_dia IN (5, 10, 12, 15, 20, 25)),

    -- Localização PostGIS para viabilidade técnica
    geom_location GEOMETRY(Point, 4326),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Criar índices de busca
CREATE INDEX IF NOT EXISTS clientes_cpf_idx ON clientes(cpf_cnpj);
CREATE INDEX IF NOT EXISTS clientes_pppoe_idx ON clientes(pppoe_user);
CREATE INDEX IF NOT EXISTS clientes_geom_idx ON clientes USING gist(geom_location);

-- 4. TABELA DE FATURAS (FINANCEIRO & CONTROLADORIA)
CREATE TABLE IF NOT EXISTS faturas (
    id VARCHAR(50) PRIMARY KEY, -- Ex: "FAT-1020"
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    valor NUMERIC(10, 2) NOT NULL CHECK (valor > 0),
    vencimento DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente', 'Paga', 'Vencida')),
    metodo VARCHAR(30) NOT NULL DEFAULT 'Pix / Boleto',
    link_pix TEXT, -- Payload Copia e Cola do Pix Dinâmico Gerencianet/Asaas
    paga_em TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABELA DE ORDENS DE SERVIÇO (O.S. / SUPORTE)
CREATE TABLE IF NOT EXISTS ordens_servico (
    id VARCHAR(20) PRIMARY KEY, -- Ex: "OS-504"
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    tipo VARCHAR(100) NOT NULL, -- Ex: "Sem Conexão", "Instalação Nova"
    tecnico VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Aberta' CHECK (status IN ('Aberta', 'Em Andamento', 'Concluída')),
    data_abertura DATE NOT NULL DEFAULT CURRENT_DATE,
    data_conclusao DATE,
    prioridade VARCHAR(20) NOT NULL DEFAULT 'Média' CHECK (prioridade IN ('Baixa', 'Média', 'Alta', 'Crítica')),
    descricao TEXT NOT NULL,
    cto_caixa VARCHAR(50) REFERENCES ctos(id),
    fotos TEXT[], -- Array de URLs das fotos de instalação ou rompimento
    geom_location GEOMETRY(Point, 4326), -- Posição de campo da O.S.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABELA DE LOGS DE EVENTOS E INTEGRAÇÃO DE REDE
CREATE TABLE IF NOT EXISTS logs_rede (
    id BIGSERIAL PRIMARY KEY,
    modulo VARCHAR(100) NOT NULL, -- "Mikrotik Borda", "Radius Server", "n8n Cron Job"
    msg TEXT NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'info' CHECK (tipo IN ('info', 'success', 'warning', 'error')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- FUNÇÃO AUXILIAR DE GEOPROCESSAMENTO:
-- Calcula se o cliente está dentro do raio de viabilidade técnica (ex: 200 metros) da CTO
-- ==========================================
CREATE OR REPLACE FUNCTION verificar_viabilidade_cto(
    cliente_geom GEOMETRY(Point, 4326),
    cto_geom GEOMETRY(Point, 4326),
    distancia_max_metros NUMERIC DEFAULT 200
) RETURNS BOOLEAN AS $$
BEGIN
    -- Utiliza ST_Distance_Spheroid para precisão métrica na Terra (WGS 84)
    RETURN ST_Distance(
        ST_Transform(cliente_geom, 3857),
        ST_Transform(cto_geom, 3857)
    ) <= distancia_max_metros;
END;
$$ LANGUAGE plpgsql;
