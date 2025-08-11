# 📊 Painel Facebook Ads

Uma aplicação web para visualizar e analisar dados de campanhas do Facebook Ads de forma simples e intuitiva.

## 🚀 Funcionalidades

- **Dashboard Completo**: Visualize métricas importantes como gasto total, impressões, conversões e CPM
- **Gráficos Interativos**: Gráficos de barras, pizza e linha para análise visual dos dados
- **Filtros Avançados**: Filtre por data, conta, status, objetivo e busque por nome
- **Tabela Detalhada**: Visualize todas as campanhas em uma tabela organizada
- **Dados em Tempo Real**: Conecte-se diretamente com a API do Facebook
- **Dados de Exemplo**: Teste a aplicação com dados simulados

## 🔧 Como Usar

### 1. Obter Token de Acesso

1. Acesse o [Facebook Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Selecione sua aplicação ou crie uma nova
3. Adicione as permissões necessárias:
   - `ads_read`
   - `ads_management`
4. Clique em "Generate Access Token"
5. Copie o token gerado

### 2. Configurar a Aplicação

1. Abra o arquivo `index.html` em seu navegador
2. Cole o token de acesso no campo "Token de Acesso"
3. Clique em "Salvar Token"
4. A aplicação irá carregar automaticamente seus dados

### 3. Usar os Filtros

- **Data**: Selecione o período desejado
- **Conta**: Filtre por conta específica ou veja todas
- **Status**: Filtre por campanhas ativas, pausadas ou deletadas
- **Objetivo**: Filtre por tipo de campanha (tráfego, vendas, leads, etc.)
- **Busca**: Digite o nome da campanha para encontrar rapidamente

## 📈 Métricas Disponíveis

### Estatísticas Gerais
- **Total Gasto**: Valor total investido nas campanhas
- **Impressões**: Número total de impressões
- **Conversões**: Número de conversões (mensagens iniciadas)
- **CPM Médio**: Custo por mil impressões

### Gráficos
- **Top 10 Campanhas por Gasto**: As campanhas que mais gastaram
- **Distribuição por Conta**: Como o gasto está distribuído entre as contas
- **CPM por Campanha**: Comparação do custo por mil impressões

### Tabela de Campanhas
- Nome da campanha
- Conta associada
- Status atual
- Objetivo da campanha
- Gasto individual
- Impressões
- CPM
- Conversões
- ROAS (Retorno sobre investimento em anúncios)

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura da página
- **CSS3**: Estilização moderna e responsiva
- **JavaScript ES6+**: Lógica da aplicação
- **Chart.js**: Gráficos interativos
- **Facebook Graph API**: Dados das campanhas

## 🔒 Segurança

- O token é armazenado apenas no localStorage do navegador
- Não há envio de dados para servidores externos
- Todas as requisições são feitas diretamente para a API do Facebook

## ⚠️ Limitações

- O token do Facebook tem prazo de validade (geralmente 60 dias)
- Algumas métricas podem não estar disponíveis dependendo das permissões
- A aplicação funciona apenas com contas de anúncio ativas

## 🐛 Solução de Problemas

### Token Inválido
- Gere um novo token no Graph API Explorer
- Verifique se as permissões estão corretas
- Certifique-se de que o token não expirou

### Sem Dados
- Verifique se há campanhas no período selecionado
- Confirme se as contas têm permissão de acesso
- Teste com dados de exemplo primeiro

### Erro de Conexão
- Verifique sua conexão com a internet
- Tente novamente em alguns minutos
- A API do Facebook pode estar temporariamente indisponível

## 📱 Responsividade

A aplicação é totalmente responsiva e funciona bem em:
- Desktop
- Tablet
- Smartphone

## 🎯 Próximas Funcionalidades

- Exportação de dados para CSV/Excel
- Mais tipos de gráficos
- Comparação de períodos
- Alertas de performance
- Integração com outras plataformas

## 📄 Licença

Este projeto é de uso livre para fins educacionais e comerciais.

---

**Desenvolvido com ❤️ para facilitar a análise de campanhas do Facebook Ads** 